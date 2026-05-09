package com.example.courseadmin.service;

import com.example.courseadmin.dto.CourseStatsDto;
import com.example.courseadmin.entity.Course;
import com.example.courseadmin.exception.CourseNotFoundException;
import com.example.courseadmin.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public List<Course> getAllCourses(String search, Boolean active) {
        String normalizedSearch = normalizeSearch(search);
        return courseRepository.findAllByFilters(normalizedSearch, active);
    }

    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new CourseNotFoundException("Курс с id " + id + " не найден"));
    }

    public Course createCourse(Course course) {
        course.setId(null);
        course.setCreatedAt(null);

        if (course.getActive() == null) {
            course.setActive(Boolean.TRUE);
        }

        return courseRepository.save(course);
    }

    public Course updateCourse(Long id, Course updatedCourse) {
        Course existingCourse = getCourseById(id);

        existingCourse.setTitle(updatedCourse.getTitle());
        existingCourse.setDescription(updatedCourse.getDescription());
        existingCourse.setTeacher(updatedCourse.getTeacher());
        existingCourse.setPrice(updatedCourse.getPrice());
        existingCourse.setDurationHours(updatedCourse.getDurationHours());
        existingCourse.setActive(updatedCourse.getActive());

        return courseRepository.save(existingCourse);
    }

    public void deleteCourse(Long id) {
        Course course = getCourseById(id);
        courseRepository.delete(course);
    }

    public CourseStatsDto getStats() {
        long totalCourses = courseRepository.count();
        long activeCourses = courseRepository.countByActive(true);
        long inactiveCourses = courseRepository.countByActive(false);
        Double averagePrice = courseRepository.findAveragePrice();

        return new CourseStatsDto(
                totalCourses,
                activeCourses,
                inactiveCourses,
                averagePrice == null ? 0.0 : averagePrice
        );
    }

    private String normalizeSearch(String search) {
        if (search == null) {
            return null;
        }

        String trimmedSearch = search.trim();
        return trimmedSearch.isEmpty() ? null : trimmedSearch;
    }
}

