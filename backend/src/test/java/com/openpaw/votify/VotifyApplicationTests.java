// TODO: Re-enable this context-load test once a dedicated test datasource is configured.
// Right now @SpringBootTest boots the full JPA context, and tests fail because Hibernate
// cannot determine a dialect without JDBC metadata / test DB properties.

// package com.openpaw.votify;

// import org.junit.jupiter.api.Test;
// import org.springframework.boot.test.context.SpringBootTest;

// @SpringBootTest
// class VotifyApplicationTests {

// 	@Test
// 	void contextLoads() {
// 	}

// }
