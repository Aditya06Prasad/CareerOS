package com.careeros.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class CareerOsApiIntegrationTests {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    void databasePingAndRoleBasedEndpointsWorkEndToEnd() throws Exception {
        // 1. Public DB health check
        mockMvc.perform(get("/api/test/db"))
                .andExpect(status().isOk());

        // 2. Public job browse
        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)));

        // 3. Student login & Student APIs
        String studentToken = loginAndGetToken("aditya.prasad@careeros.demo", "Student@123", "student");

        mockMvc.perform(get("/api/student/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeJobsCount", greaterThanOrEqualTo(1)));

        mockMvc.perform(get("/api/student/profile")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("aditya.prasad@careeros.demo")));

        mockMvc.perform(get("/api/student/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/student/ai/skill-gap")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.connected", is(false)));

        mockMvc.perform(post("/api/student/ai/assistant")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Check integration contract\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.connected", is(false)))
                .andExpect(jsonPath("$.status", is("NOT_CONNECTED")));

        // Verify Student cannot access Admin or Recruiter routes (RBAC)
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/recruiter/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // 4. Recruiter login & Recruiter APIs (create + delete job)
        String recruiterToken = loginAndGetToken("ananya.verma@razorpay.demo", "Recruiter@123", "recruiter");

        mockMvc.perform(get("/api/recruiter/dashboard")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeJobsCount", greaterThanOrEqualTo(1)));

        mockMvc.perform(get("/api/recruiter/profile")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName").isNotEmpty());

        mockMvc.perform(get("/api/recruiter/candidates")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/recruiter/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/recruiter/analytics")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk());

        MvcResult createdJobRes = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Integration Test Engineer\",\"description\":\"Temporary test job\",\"location\":\"Bengaluru\",\"workMode\":\"Hybrid\",\"jobType\":\"Full-Time\",\"openings\":2,\"skills\":[\"Java\",\"React\"]}"))
                .andExpect(status().isCreated())
                .andReturn();
        String createdJobId = objectMapper.readTree(createdJobRes.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(delete("/api/recruiter/jobs/" + createdJobId)
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk());

        // 5. Admin login & Admin APIs
        String adminToken = loginAndGetToken("vikram.nair@careeros.demo", "Admin@123", "admin");

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents", greaterThanOrEqualTo(2)));

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(3)));

        mockMvc.perform(get("/api/admin/recruiters")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/jobs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/analytics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/security-events")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)));

        // Notifications endpoint check
        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    private String loginAndGetToken(String email, String password, String role) throws Exception {
        String body = objectMapper.writeValueAsString(
                java.util.Map.of("email", email, "password", password, "role", role)
        );
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }
}
