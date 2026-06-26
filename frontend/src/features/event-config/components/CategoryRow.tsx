import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronRight, ChevronDown } from "lucide-react";
import VotingSessionConfig from "./VotingSessionConfig";
import type { CategoryPayload, CriterionPayload, VotingType } from "@/services/api";

type Props = {
  cat: CategoryPayload;
  defaultExpanded?: boolean;
  onDelete: (e: React.MouseEvent) => void;
  onUpdateDates: (start: string, end: string) => void;
  onUpdateAllowedVoters: (voters: string[]) => void;
  onUpdateCanVoteOwnProject: (value: boolean) => void;
  onUpdateVotingType: (type: VotingType) => void;
  onCloseVoting: () => void;
  onExtend24h: () => void;
  onAddScale: (desc: string) => void;
  onDeleteScale: (scaleIndex: number) => void;
  onRenameScale: (scaleIndex: number, newDescription: string) => void;
  onAddCriterion: (scaleIndex: number, criterion: CriterionPayload) => void;
  onDeleteCriterion: (scaleIndex: number, criterionIndex: number) => void;
  eventEndDate: string;
};

export default function CategoryRow({
  cat,
  defaultExpanded = false,
  onDelete,
  onUpdateDates,
  onUpdateAllowedVoters,
  onUpdateCanVoteOwnProject,
  onUpdateVotingType,
  onCloseVoting,
  onExtend24h,
  onAddScale,
  onDeleteScale,
  onRenameScale,
  onAddCriterion,
  onDeleteCriterion,
  eventEndDate,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="border rounded-lg overflow-hidden">
      <div
        className="flex items-center justify-between p-3 bg-card hover:bg-muted/50 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          {isExpanded
            ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
            : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
          <span className="font-medium">{cat.name}</span>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {isExpanded && (
        <div className="p-4 border-t">
          {cat.votingSession ? (
            <VotingSessionConfig
              key={cat.votingSession.startTime}
              session={cat.votingSession}
              onUpdateDates={onUpdateDates}
              onUpdateAllowedVoters={onUpdateAllowedVoters}
              onUpdateCanVoteOwnProject={onUpdateCanVoteOwnProject}
              onUpdateVotingType={onUpdateVotingType}
              onCloseVoting={onCloseVoting}
              onExtend24h={onExtend24h}
              onAddScale={onAddScale}
              onDeleteScale={onDeleteScale}
              onRenameScale={onRenameScale}
              onAddCriterion={onAddCriterion}
              onDeleteCriterion={onDeleteCriterion}
              eventEndDate={eventEndDate}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
