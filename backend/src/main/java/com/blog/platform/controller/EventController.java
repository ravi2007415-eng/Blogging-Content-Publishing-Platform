package com.blog.platform.controller;

import com.blog.platform.exception.BadRequestException;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.model.entity.Event;
import com.blog.platform.repository.EventRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/events")
public class EventController {

    private static final Set<String> ALLOWED_STATUSES = Set.of("UPCOMING", "ONGOING", "COMPLETED", "CANCELLED");

    private final EventRepository eventRepository;

    public EventController(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @GetMapping
    public ResponseEntity<List<Event>> getAllEvents(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String subCategory,
            @RequestParam(required = false) String status) {
        if (category != null && !category.isBlank() && subCategory != null && !subCategory.isBlank()) {
            return ResponseEntity.ok(eventRepository.findByCategoryNameIgnoreCaseAndSubCategoryNameIgnoreCase(category, subCategory));
        } else if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(eventRepository.findByCategoryNameIgnoreCase(category));
        } else if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(eventRepository.findByStatusIgnoreCase(status));
        }
        return ResponseEntity.ok(eventRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));
        return ResponseEntity.ok(event);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('AUTHOR', 'ADMIN')")
    public ResponseEntity<Event> createEvent(@Valid @RequestBody Event event) {
        event.setId(null);
        normalizeAndValidate(event);
        Event saved = eventRepository.save(event);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('AUTHOR', 'ADMIN')")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @Valid @RequestBody Event request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with ID: " + id));

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setCategoryName(request.getCategoryName());
        event.setSubCategoryName(request.getSubCategoryName());
        event.setEventDate(request.getEventDate());
        event.setEventTime(request.getEventTime());
        event.setLocation(request.getLocation());
        event.setRegistrationUrl(request.getRegistrationUrl());
        if (request.getStatus() != null) {
            event.setStatus(request.getStatus());
        }
        if (request.getOrganizer() != null) {
            event.setOrganizer(request.getOrganizer());
        }
        if (request.getCoverImageUrl() != null) {
            event.setCoverImageUrl(request.getCoverImageUrl());
        }
        normalizeAndValidate(event);
        return ResponseEntity.ok(eventRepository.save(event));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('AUTHOR', 'ADMIN')")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found with ID: " + id);
        }
        eventRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void normalizeAndValidate(Event event) {
        String status = event.getStatus() == null || event.getStatus().isBlank()
                ? "UPCOMING" : event.getStatus().trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(status)) {
            throw new BadRequestException("Invalid event status '" + event.getStatus()
                    + "'. Allowed values: UPCOMING, ONGOING, COMPLETED, CANCELLED");
        }
        event.setStatus(status);
        if (event.getTitle() != null) event.setTitle(event.getTitle().trim());
        if (event.getCategoryName() != null) event.setCategoryName(event.getCategoryName().trim());
        if (event.getSubCategoryName() != null) event.setSubCategoryName(event.getSubCategoryName().trim());
        if (event.getLocation() != null) event.setLocation(event.getLocation().trim());
    }
}
