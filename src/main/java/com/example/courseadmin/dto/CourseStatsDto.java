package com.example.courseadmin.dto;

public class CourseStatsDto {

    private long totalCourses;
    private long activeCourses;
    private long inactiveCourses;
    private double averagePrice;

    public CourseStatsDto() {
    }

    public CourseStatsDto(long totalCourses, long activeCourses, long inactiveCourses, double averagePrice) {
        this.totalCourses = totalCourses;
        this.activeCourses = activeCourses;
        this.inactiveCourses = inactiveCourses;
        this.averagePrice = averagePrice;
    }

    public long getTotalCourses() {
        return totalCourses;
    }

    public void setTotalCourses(long totalCourses) {
        this.totalCourses = totalCourses;
    }

    public long getActiveCourses() {
        return activeCourses;
    }

    public void setActiveCourses(long activeCourses) {
        this.activeCourses = activeCourses;
    }

    public long getInactiveCourses() {
        return inactiveCourses;
    }

    public void setInactiveCourses(long inactiveCourses) {
        this.inactiveCourses = inactiveCourses;
    }

    public double getAveragePrice() {
        return averagePrice;
    }

    public void setAveragePrice(double averagePrice) {
        this.averagePrice = averagePrice;
    }
}

