package com.example.courseadmin.repository;

import com.example.courseadmin.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    @Query("SELECT c FROM Course c " +
            "WHERE (:search IS NULL OR :search = '' " +
            "OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(c.teacher) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:active IS NULL OR c.active = :active) " +
            "ORDER BY c.createdAt DESC")
    List<Course> findAllByFilters(@Param("search") String search, @Param("active") Boolean active);

    long countByActive(boolean active);

    @Query("SELECT AVG(c.price) FROM Course c")
    Double findAveragePrice();
}

