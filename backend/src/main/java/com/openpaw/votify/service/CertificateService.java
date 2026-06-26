package com.openpaw.votify.service;

import com.openpaw.votify.dto.CertificateFile;
import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.RankingEntry;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.projectEntity.Project;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class CertificateService {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Autowired
    private ProjectService projectService;

    @Autowired
    private EventService eventService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserProjectService userProjectService;

	@Autowired
	private RankingService rankingService;

    public CertificateFile generateProjectCertificate(UUID projectId, UUID userId) {
        if (!userProjectService.isUserProjectMember(userId, projectId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not a member of this project");
        }

        Project project = projectService.getProjectById(projectId);

        if (project.getEventId() == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Project has no event");
        }

        Event event = eventService.findById(project.getEventId());
        User user = userService.getUserById(userId);

		Integer prizePosition = getPrizePosition(event.getId(), projectId);
		
		byte[] content = prizePosition != null
		? buildPrizePdf(event.getName(), project.getTitle(), user.getName(), prizePosition, LocalDate.now())
		: buildParticipationPdf(event.getName(), project.getTitle(), user.getName(), LocalDate.now());

		String fileName = prizePosition != null
		? "certificado-premio-" + slug(event.getName()) + "-" + slug(project.getTitle()) + ".pdf"
		: "certificado-participacion-" + slug(event.getName()) + "-" + slug(project.getTitle()) + ".pdf";

        return new CertificateFile(fileName, content);
    }

	private Integer getPrizePosition(UUID eventId, UUID projectId) {
		List<RankingEntry> ranking = rankingService.getGlobalRanking(eventId);

		for (int i = 0; i < ranking.size() && i < 3; i++) {
			if (ranking.get(i).getProjectId().equals(projectId)) {
				return i + 1;
			}
		}

		return null;
	}

	private String prizeName(int position) {
		return switch (position) {
			case 1 -> "1er puesto";
			case 2 -> "2do puesto";
			case 3 -> "3er puesto";
			default -> null;
		};
	}

	private byte[] buildParticipationPdf(String eventName, String projectTitle, String participantName, LocalDate generationDate) {
		return buildPdf(
				"Certificado de participacion",
				"ha participado en el proyecto",
				eventName, projectTitle, participantName, null,  generationDate
		);
	}

	private byte[] buildPrizePdf(String eventName, String projectTitle, String participantName, int position, LocalDate generationDate) {
		return buildPdf(
				"Certificado de premio",
				"ha obtenido el " + prizeName(position) + " con el proyecto",
				eventName, projectTitle, participantName, prizeName(position), generationDate
		);
	}

	private byte[] buildPdf(String certificateTitle, String projectLine, String eventName, String projectTitle, String participantName, String prizeLine, LocalDate generationDate) {
		try (PDDocument document = new PDDocument();
			ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {

			PDPage page = new PDPage(PDRectangle.A4);
			document.addPage(page);

			drawCertificatePage(document, page, certificateTitle, projectLine, eventName, projectTitle, participantName, prizeLine, generationDate);

			document.save(outputStream);
			return outputStream.toByteArray();
		} catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not generate certificate", e);
		}
	}

	private void drawCertificatePage(PDDocument document, PDPage page, String certificateTitle, String projectLine, 
		String eventName, String projectTitle, String participantName, String prizeLine, LocalDate generationDate) 
	throws IOException {
		PDFont titleFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
		PDFont regularFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
		PDFont boldFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);

		PDRectangle box = page.getMediaBox();

		float margin = 55;
		float borderWidth = box.getWidth() - (margin * 2);
		float borderHeight = box.getHeight() - (margin * 2);
		float centerY = box.getHeight() / 2;
		float titleY = box.getHeight() - margin - 95;

		try (PDPageContentStream content = new PDPageContentStream(document, page)) {
			content.addRect(margin, margin, borderWidth, borderHeight);
			content.stroke();

			drawCentered(content, titleFont, 28, certificateTitle, titleY, box);

			drawCentered(content, regularFont, 14, "Se certifica que", centerY + 95, box);
			drawCentered(content, boldFont, 24, participantName, centerY + 55, box);

			//drawCentered(content, regularFont, 14, projectLine, centerY - 5, box);
			drawCenteredLineWithBoldPart(content, regularFont, boldFont, projectLine, prizeLine, centerY - 5, box);
			drawCentered(content, boldFont, 20, projectTitle, centerY - 40, box);

			drawCentered(content, regularFont, 14, "correspondiente al evento", centerY - 100, box);
			drawCentered(content, boldFont, 20, eventName, centerY - 135, box);

			drawCentered(content, regularFont, 12, 
				"Emitido el " + generationDate.format(DATE_FORMAT), margin + 45, box);
		}
	}

	private void drawCentered(PDPageContentStream content, PDFont font, float preferredFontSize, String value, 
		float y, PDRectangle box) 
	throws IOException {
		String text = sanitizeForFont(font, value);
		float fontSize = fitFontSize(font, text, preferredFontSize, box.getWidth() - 120);
		float textWidth = font.getStringWidth(text) / 1000 * fontSize;
		float x = Math.max(60, (box.getWidth() - textWidth) / 2);

		drawText(content, font, fontSize, text, x, y);
	}

	private void drawCenteredLineWithBoldPart(PDPageContentStream content, PDFont regularFont, PDFont boldFont, String line, String boldPart, float y, PDRectangle box) throws IOException {
		if (boldPart == null || boldPart.isBlank() || !line.contains(boldPart)) {
			drawCentered(content, regularFont, 14, line, y, box);
			return;
		}

		String beforeBold = line.substring(0, line.indexOf(boldPart));
		String afterBold = line.substring(line.indexOf(boldPart) + boldPart.length());

		float fontSize = 14;
		String beforeText = sanitizeForFont(regularFont, beforeBold);
		String boldText = sanitizeForFont(boldFont, boldPart);
		String afterText = sanitizeForFont(regularFont, afterBold);

		float beforeWidth = regularFont.getStringWidth(beforeText) / 1000 * fontSize;
		float boldWidth = boldFont.getStringWidth(boldText) / 1000 * fontSize;
		float afterWidth = regularFont.getStringWidth(afterText) / 1000 * fontSize;

		float totalWidth = beforeWidth + boldWidth + afterWidth;
		float x = Math.max(60, (box.getWidth() - totalWidth) / 2);

		drawText(content, regularFont, fontSize, beforeText, x, y);
		drawText(content, boldFont, fontSize, boldText, x + beforeWidth, y);
		drawText(content, regularFont, fontSize, afterText, x + beforeWidth + boldWidth, y);
	}

	private void drawText(PDPageContentStream content, PDFont font, float fontSize, String text, float x, float y) throws IOException {
		content.beginText();
		content.setFont(font, fontSize);
		content.newLineAtOffset(x, y);
		content.showText(text);
		content.endText();
	}

	private float fitFontSize(PDFont font, String text, float preferredFontSize, float maxWidth) throws IOException {
		float fontSize = preferredFontSize;

		while (fontSize > 10 && font.getStringWidth(text) / 1000 * fontSize > maxWidth) {
			fontSize -= 1;
		}

		return fontSize;
	}

	private String sanitizeForFont(PDFont font, String value) {
		String text = value == null || value.isBlank()
				? "-"
				: value.replace('\n', ' ').replace('\r', ' ');

		StringBuilder result = new StringBuilder();

		text.codePoints().forEach(codePoint -> {
			String character = new String(Character.toChars(codePoint));

			try {
				font.encode(character);
				result.append(character);
			} catch (IOException | IllegalArgumentException e) {
				result.append('?');
			}
		});

		return result.toString();
	}

	private String slug(String value) {
		String fallback = value == null || value.isBlank() ? "certificado" : value;

		String slug = Normalizer.normalize(fallback, Normalizer.Form.NFD)
				.replaceAll("\\p{M}", "")
				.toLowerCase(Locale.ROOT)
				.replaceAll("[^a-z0-9]+", "-")
				.replaceAll("(^-|-$)", "");

		return slug.isBlank() ? "certificado" : slug;
	}
}
