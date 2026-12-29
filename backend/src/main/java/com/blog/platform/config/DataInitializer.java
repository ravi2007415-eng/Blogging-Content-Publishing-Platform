package com.blog.platform.config;

import com.blog.platform.model.entity.Category;
import com.blog.platform.model.entity.Event;
import com.blog.platform.model.entity.SubCategory;
import com.blog.platform.model.entity.User;
import com.blog.platform.model.enums.Role;
import com.blog.platform.repository.CategoryRepository;
import com.blog.platform.repository.EventRepository;
import com.blog.platform.repository.SubCategoryRepository;
import com.blog.platform.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SubCategoryRepository subCategoryRepository;
    private final EventRepository eventRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           CategoryRepository categoryRepository,
                           SubCategoryRepository subCategoryRepository,
                           EventRepository eventRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.subCategoryRepository = subCategoryRepository;
        this.eventRepository = eventRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        ensureUser("admin", "admin@blogplatform.com", "Platform Administrator", Role.ROLE_ADMIN);
        ensureUser("tech_guru", "author@blogplatform.com", "Alex Mercer", Role.ROLE_AUTHOR);
        ensureUser("jane_dev", "jane@example.com", "Jane Doe", Role.ROLE_USER);
        logger.info("Default application users verified and ready for authentication.");

        ensureCategories();
        ensureSubCategories();
        ensureSampleEvents();
    }

    private void ensureCategories() {
        List<CategorySeed> defaultCategories = List.of(
            new CategorySeed("Technology", "technology", "Hardware, software architecture, emerging tech trends, and cybersecurity."),
            new CategorySeed("AI & Machine Learning", "ai-ml", "Generative AI, Large Language Models, deep learning, and intelligent agents."),
            new CategorySeed("Programming", "programming", "Languages, design patterns, clean code, and developer tooling."),
            new CategorySeed("Web Development", "web-development", "Frontend frameworks, responsive UI, CSS architecture, and web performance."),
            new CategorySeed("Cloud & DevOps", "cloud-devops", "Container orchestration, CI/CD pipelines, cloud platforms, and site reliability."),
            new CategorySeed("Education", "education", "Learning techniques, student success guides, academic research, and online education."),
            new CategorySeed("Business", "business", "Startups, venture capital, enterprise leadership, and digital transformation."),
            new CategorySeed("Finance", "finance", "FinTech, markets, algorithmic trading, personal wealth, and decentralized finance."),
            new CategorySeed("Travel", "travel", "Digital nomad guides, cultural insights, and global journeys."),
            new CategorySeed("Lifestyle", "lifestyle", "Productivity, wellness, habit formation, and mindful living."),
            new CategorySeed("Science", "science", "Astrophysics, quantum computing, renewable energy, and biological breakthroughs."),
            new CategorySeed("Sports", "sports", "Tournament coverage, athlete features, and sports analytics."),
            new CategorySeed("Entertainment", "entertainment", "Film, cinema analysis, interactive media, and music tech."),
            new CategorySeed("Cars", "cars", "Electric vehicles, automotive engineering, and autonomous transport."),
            new CategorySeed("Gaming", "gaming", "Game development, esports, engine design, and interactive media."),
            new CategorySeed("Software Engineering", "software-engineering", "Architecture, backend design, clean code, and engineering patterns.")
        );

        for (CategorySeed seed : defaultCategories) {
            // Dev seed data (data.sql) may already define an equivalent category under a different slug.
            if ("ai-ml".equals(seed.slug) && categoryRepository.existsBySlug("artificial-intelligence")) {
                continue;
            }
            if ("cloud-devops".equals(seed.slug) && categoryRepository.existsBySlug("devops-cloud")) {
                continue;
            }
            if (!categoryRepository.existsBySlug(seed.slug) && !categoryRepository.existsByName(seed.name)) {
                Category cat = new Category(null, seed.name, seed.slug, seed.description);
                categoryRepository.save(cat);
                logger.info("Initialized default category: {}", seed.name);
            }
        }
    }

    private void ensureSubCategories() {
        Map<String, String[][]> taxonomy = new LinkedHashMap<>();
        taxonomy.put("technology", new String[][]{
            {"Cybersecurity", "Zero trust, network security, cryptography, and defense."},
            {"Hardware & Chips", "Semiconductors, processors, and computer architecture."},
            {"Internet & Networking", "Protocols, infrastructure, and telecommunications."}
        });
        taxonomy.put("ai-ml", new String[][]{
            {"LLMs & GenAI", "Transformer models, prompt engineering, and agent systems."},
            {"Computer Vision", "Image recognition, spatial computing, and video processing."},
            {"MLOps", "Model deployment, pipeline automation, and monitoring."}
        });
        taxonomy.put("programming", new String[][]{
            {"Java & Spring", "Enterprise backend development, JVM internals, Spring ecosystem."},
            {"Python", "Data science, automation, backend APIs with FastAPI/Django."},
            {"Rust & Systems", "Memory-safe systems programming, performance engineering."},
            {"TypeScript & JavaScript", "Full-stack JS, Node.js runtimes, and typing best practices."}
        });
        taxonomy.put("web-development", new String[][]{
            {"React Ecosystem", "React 18/19, hooks, state management, and server components."},
            {"Modern CSS & Styling", "Design systems, tokens, glassmorphism, responsive layouts."},
            {"Full-Stack Frameworks", "Next.js, Remix, Astro, and Vite build tooling."}
        });
        taxonomy.put("cloud-devops", new String[][]{
            {"Kubernetes & Docker", "Containerization, microservice deployment, cluster scaling."},
            {"CI/CD & Automation", "GitHub Actions, Jenkins, automated testing, release pipelines."},
            {"AWS & GCP", "Cloud architecture, serverless, and cloud database optimization."}
        });
        taxonomy.put("education", new String[][]{
            {"Learning Strategies", "Spaced repetition, deep work, active recall, and study systems."},
            {"Student Career Guides", "Internships, resumes, technical interviews, and portfolio projects."},
            {"Online Courses & MOOCs", "Self-taught developer journeys and curriculum recommendations."}
        });
        taxonomy.put("business", new String[][]{
            {"Startups & SaaS", "Product-market fit, fundraising, bootstrapping, and scaling."},
            {"Product Management", "Roadmapping, UX research, OKRs, and agile methodology."},
            {"Strategy & Leadership", "Organizational culture, team scaling, and executive decision-making."}
        });
        taxonomy.put("finance", new String[][]{
            {"FinTech & Payments", "Digital banking, Stripe integration, open banking protocols."},
            {"Personal Investing", "Index funds, long-term wealth, and portfolio diversification."},
            {"Markets & Macro", "Economic indicators, interest rates, and market analysis."}
        });
        taxonomy.put("travel", new String[][]{
            {"Digital Nomad Hubs", "Remote work cities, visas, coworking, and expat lifestyle."},
            {"Adventure Travel", "Hiking, wilderness exploration, and off-the-beaten-path routes."}
        });
        taxonomy.put("lifestyle", new String[][]{
            {"Productivity & Habits", "Time blocking, habit tracking, minimalism, and focus."},
            {"Health & Wellness", "Ergonomics, mindfulness for developers, and longevity."}
        });
        taxonomy.put("science", new String[][]{
            {"Quantum Physics", "Qubits, quantum entanglement, and supercomputing."},
            {"Space Exploration", "Mars missions, satellite constellations, and astronomy."},
            {"Clean Energy", "Solar, fusion research, battery chemistry, and green tech."}
        });
        taxonomy.put("sports", new String[][]{
            {"Sports Analytics", "Data science in athletic performance and game strategy."},
            {"Football & Basketball", "Tactical breakdowns, championship updates, and team dynamics."},
            {"Formula 1 & Racing", "Aerodynamics, race telemetry, and driver profiles."}
        });
        taxonomy.put("entertainment", new String[][]{
            {"Cinema & Directing", "Film analysis, visual effects, and cinematic craft."},
            {"Audio & Music Tech", "Synthesizers, spatial audio, and digital music production."}
        });
        taxonomy.put("cars", new String[][]{
            {"Electric Vehicles", "Battery architecture, EV charging networks, and motor tech."},
            {"Autonomous Driving", "LiDAR, neural vision systems, and self-driving safety."}
        });
        taxonomy.put("gaming", new String[][]{
            {"Game Engines & Tech", "Unreal Engine, Unity, Godot, and shader programming."},
            {"Indie Game Design", "Mechanics, pixel art, narrative design, and publishing."}
        });
        taxonomy.put("software-engineering", new String[][]{
            {"System Design", "Scalability, distributed systems, and reliability patterns."},
            {"Backend Architecture", "APIs, microservices, persistence, and security."},
            {"Clean Code & Patterns", "Refactoring, testing, and maintainable design."}
        });

        for (Map.Entry<String, String[][]> entry : taxonomy.entrySet()) {
            Optional<Category> catOpt = categoryRepository.findBySlug(entry.getKey());
            if (catOpt.isEmpty() && "ai-ml".equals(entry.getKey())) {
                catOpt = categoryRepository.findBySlug("artificial-intelligence");
            }
            if (catOpt.isEmpty() && "cloud-devops".equals(entry.getKey())) {
                catOpt = categoryRepository.findBySlug("devops-cloud");
            }
            if (catOpt.isEmpty()) continue;
            Category category = catOpt.get();
            for (String[] row : entry.getValue()) {
                String name = row[0];
                String description = row[1];
                String slug = toSlug(name);
                if (!subCategoryRepository.existsByCategoryIdAndSlug(category.getId(), slug)) {
                    subCategoryRepository.save(new SubCategory(null, name, slug, description, category));
                }
            }
        }
    }

    private void ensureSampleEvents() {
        if (eventRepository.count() > 0) return;

        Event aiSummit = new Event();
        aiSummit.setTitle("Global AI Summit & Agentic Systems Expo");
        aiSummit.setDescription("Two days of keynotes, hands-on labs, and demos covering LLM agents, evaluation pipelines, and production MLOps.");
        aiSummit.setCategoryName("AI & Machine Learning");
        aiSummit.setSubCategoryName("LLMs & GenAI");
        aiSummit.setEventDate(LocalDate.now().plusDays(21).toString());
        aiSummit.setEventTime("10:00 AM PST");
        aiSummit.setLocation("Moscone Center, San Francisco");
        aiSummit.setRegistrationUrl("https://example.com/ai-summit");
        aiSummit.setStatus("UPCOMING");
        aiSummit.setOrganizer("Keryx Events Desk");
        aiSummit.setCoverImageUrl("https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80");

        Event reactBootcamp = new Event();
        reactBootcamp.setTitle("Full-Stack React & Spring Boot Bootcamp");
        reactBootcamp.setDescription("Live online bootcamp building a production blog platform with React, Vite, Spring Boot 3, and JWT security.");
        reactBootcamp.setCategoryName("Web Development");
        reactBootcamp.setSubCategoryName("React Ecosystem");
        reactBootcamp.setEventDate(LocalDate.now().plusDays(10).toString());
        reactBootcamp.setEventTime("6:00 PM IST");
        reactBootcamp.setLocation("Online / Remote");
        reactBootcamp.setRegistrationUrl("https://example.com/react-bootcamp");
        reactBootcamp.setStatus("UPCOMING");
        reactBootcamp.setOrganizer("Keryx Academy");
        reactBootcamp.setCoverImageUrl("https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80");

        Event k8sWorkshop = new Event();
        k8sWorkshop.setTitle("Cloud Native Kubernetes Workshop");
        k8sWorkshop.setDescription("Hands-on workshop covering containers, Kubernetes deployments, Helm charts, and CI/CD pipelines.");
        k8sWorkshop.setCategoryName("Cloud & DevOps");
        k8sWorkshop.setSubCategoryName("Kubernetes & Docker");
        k8sWorkshop.setEventDate(LocalDate.now().plusDays(35).toString());
        k8sWorkshop.setEventTime("11:00 AM GMT");
        k8sWorkshop.setLocation("ExCeL London");
        k8sWorkshop.setRegistrationUrl("https://example.com/k8s-workshop");
        k8sWorkshop.setStatus("UPCOMING");
        k8sWorkshop.setOrganizer("Cloud Native Community");
        k8sWorkshop.setCoverImageUrl("https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=80");

        eventRepository.saveAll(List.of(aiSummit, reactBootcamp, k8sWorkshop));
        logger.info("Seeded {} sample events.", 3);
    }

    private String toSlug(String input) {
        return input.toLowerCase().replaceAll("[^a-z0-9\\s-]", "").trim().replaceAll("\\s+", "-");
    }

    private static class CategorySeed {
        final String name;
        final String slug;
        final String description;

        CategorySeed(String name, String slug, String description) {
            this.name = name;
            this.slug = slug;
            this.description = description;
        }
    }

    private void ensureUser(String username, String email, String fullName, Role role) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(email);
        }

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            boolean needsUpdate = false;
            if (!passwordEncoder.matches("password123", user.getPassword())) {
                user.setPassword(passwordEncoder.encode("password123"));
                needsUpdate = true;
            }
            if (!Boolean.TRUE.equals(user.getEmailVerified())) {
                user.setEmailVerified(true);
                needsUpdate = true;
            }
            if (!Boolean.TRUE.equals(user.getEnabled())) {
                user.setEnabled(true);
                needsUpdate = true;
            }
            if (needsUpdate) {
                userRepository.save(user);
                logger.info("Updated default user credentials/status for: {}", username);
            }
        } else {
            User newUser = new User();
            newUser.setUsername(username);
            newUser.setEmail(email);
            newUser.setFullName(fullName);
            newUser.setPassword(passwordEncoder.encode("password123"));
            newUser.setRole(role);
            newUser.setEnabled(true);
            newUser.setEmailVerified(true);
            userRepository.save(newUser);
            logger.info("Created default user: {}", username);
        }
    }
}
