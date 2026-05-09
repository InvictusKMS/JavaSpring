# Руководство по проекту CourseAdminApplication

## Обзор проекта

CourseAdminApplication - это веб-приложение на базе Spring Boot для администрирования онлайн-курсов. Приложение предоставляет REST API для управления каталогом курсов и простой веб-интерфейс для взаимодействия с данными.

### Архитектура приложения

Приложение построено по многослойной архитектуре Spring Boot:

- **Presentation Layer (Контроллер)**: Обрабатывает HTTP запросы и возвращает ответы
- **Service Layer (Сервис)**: Содержит бизнес-логику
- **Repository Layer (Репозиторий)**: Отвечает за доступ к данным
- **Entity Layer (Сущность)**: Представляет модель данных

## Основные компоненты

### 1. Главный класс приложения

**Файл**: `CourseAdminApplication.java`

```java
@SpringBootApplication
public class CourseAdminApplication {
    public static void main(String[] args) {
        SpringApplication.run(CourseAdminApplication.class, args);
    }
}
```

Этот класс является точкой входа в приложение. Аннотация `@SpringBootApplication` включает:
- `@Configuration` - определяет класс как источник конфигурации
- `@EnableAutoConfiguration` - автоматически настраивает Spring Boot
- `@ComponentScan` - сканирует компоненты в пакете

### 2. Модель данных (Entity)

**Файл**: `Course.java`

Сущность `Course` представляет курс в базе данных:

```java
@Entity
@Table(name = "courses")
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank
    private String title;
    
    private String description;
    
    @NotBlank
    private String teacher;
    
    @NotNull
    @DecimalMin("0.0")
    private Double price;
    
    @NotNull
    @Positive
    private Integer durationHours;
    
    @NotNull
    private Boolean active;
    
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
```

**Поля сущности:**
- `id` - уникальный идентификатор (автоинкремент)
- `title` - название курса (обязательно)
- `description` - описание курса
- `teacher` - имя преподавателя (обязательно)
- `price` - цена курса (неотрицательная)
- `durationHours` - длительность в часах (положительная)
- `active` - статус активности курса
- `createdAt` - дата создания (автоматически заполняется)

### 3. Репозиторий данных

**Файл**: `CourseRepository.java`

```java
public interface CourseRepository extends JpaRepository<Course, Long> {
    @Query("SELECT c FROM Course c WHERE ...")
    List<Course> findAllByFilters(String search, Boolean active);
    
    long countByActive(boolean active);
    
    @Query("SELECT AVG(c.price) FROM Course c")
    Double findAveragePrice();
}
```

Репозиторий предоставляет методы для работы с базой данных:
- Наследует базовые CRUD операции от `JpaRepository`
- Кастомные запросы с фильтрацией по названию/преподавателю и статусу
- Методы для подсчета активных/неактивных курсов
- Расчет средней цены

### 4. Сервисный слой

**Файл**: `CourseService.java`

Сервис содержит бизнес-логику:

```java
@Service
public class CourseService {
    // CRUD операции
    public List<Course> getAllCourses(String search, Boolean active)
    public Course getCourseById(Long id)
    public Course createCourse(Course course)
    public Course updateCourse(Long id, Course course)
    public void deleteCourse(Long id)
    
    // Статистика
    public CourseStatsDto getStats()
}
```

**Основные функции:**
- Получение курсов с фильтрами (поиск, статус активности)
- CRUD операции с валидацией
- Генерация статистики (общее количество, активные/неактивные, средняя цена)

### 5. REST Контроллер

**Файл**: `CourseController.java`

```java
@RestController
@RequestMapping("/api/courses")
public class CourseController {
    @GetMapping
    public List<Course> getAllCourses(...)
    
    @GetMapping("/stats")
    public CourseStatsDto getStats()
    
    @GetMapping("/{id}")
    public Course getCourseById(@PathVariable Long id)
    
    @PostMapping
    public ResponseEntity<Course> createCourse(@Valid @RequestBody Course course)
    
    @PutMapping("/{id}")
    public Course updateCourse(@PathVariable Long id, @Valid @RequestBody Course course)
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id)
}
```

**REST API endpoints:**
- `GET /api/courses` - получение всех курсов (с фильтрами)
- `GET /api/courses/stats` - статистика курсов
- `GET /api/courses/{id}` - курс по ID
- `POST /api/courses` - создание курса
- `PUT /api/courses/{id}` - обновление курса
- `DELETE /api/courses/{id}` - удаление курса

### 6. DTO для статистики

**Файл**: `CourseStatsDto.java`

```java
public class CourseStatsDto {
    private long totalCourses;
    private long activeCourses;
    private long inactiveCourses;
    private double averagePrice;
}
```

DTO для передачи статистики без лишних данных.

### 7. Обработка исключений

**Файлы**: `CourseNotFoundException.java`, `GlobalExceptionHandler.java`

- `CourseNotFoundException` - исключение для не найденных курсов
- `GlobalExceptionHandler` - глобальный обработчик исключений с `@RestControllerAdvice`

Обрабатывает:
- `CourseNotFoundException` → 404 Not Found
- `MethodArgumentNotValidException` → 400 Bad Request с деталями валидации
- `HttpMessageNotReadableException` → 400 Bad Request для некорректного JSON

## Конфигурация

**Файл**: `application.properties`

```properties
# База данных H2 в памяти
spring.datasource.url=jdbc:h2:mem:course_db
spring.datasource.driver-class-name=org.h2.Driver

# JPA настройки
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.defer-datasource-initialization=true

# SQL инициализация
spring.sql.init.mode=always

# H2 консоль для отладки
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console

# Сервер
server.port=8080
```

## Начальные данные

**Файл**: `data.sql`

Содержит 5 тестовых курсов с различными статусами и ценами.

## Фронтенд

### HTML (index.html)
Простая HTML страница с:
- Заголовком и описанием
- Карточками статистики
- Формой для создания/редактирования курсов
- Таблицей курсов с поиском и фильтрами

### JavaScript (app.js)
Взаимодействие с API:
- Загрузка и отображение курсов
- Создание, редактирование, удаление курсов
- Поиск и фильтрация
- Обновление статистики
- Обработка ошибок

### CSS (styles.css)
Стилизация интерфейса с использованием CSS переменных и современного дизайна.

## Как запустить приложение

1. **Требования:**
   - Java 8+
   - Maven

2. **Запуск:**
   ```bash
   mvn spring-boot:run
   ```

3. **Доступ:**
   - Веб-интерфейс: http://localhost:8080
   - H2 консоль: http://localhost:8080/h2-console
   - REST API: http://localhost:8080/api/courses

## Архитектурные принципы

### SOLID принципы:
- **Single Responsibility**: Каждый класс имеет одну ответственность
- **Open/Closed**: Код открыт для расширения, закрыт для модификации
- **Liskov Substitution**: Подклассы могут заменять базовые классы
- **Interface Segregation**: Интерфейсы разделены по ответственности
- **Dependency Inversion**: Зависимости инвертированы через DI

### REST принципы:
- Использование правильных HTTP методов
- Статусные коды для разных ситуаций
- JSON формат данных
- Идемпотентность операций

### Безопасность данных:
- Валидация входных данных
- Обработка исключений
- SQL-инъекции предотвращены через JPA

## Возможные улучшения

1. **Аутентификация и авторизация** (Spring Security)
2. **Пагинация** для больших списков
3. **Кэширование** для часто запрашиваемых данных
4. **Логирование** операций
5. **Docker** контейнеризация
6. **Тестирование** (unit, integration tests)
7. **Документация API** (Swagger/OpenAPI)
8. **Фронтенд фреймворк** (React/Vue/Angular)

## Заключение

Это полнофункциональное Spring Boot приложение демонстрирует современные практики разработки:
- Многослойная архитектура
- REST API
- JPA/Hibernate для работы с БД
- Валидация данных
- Обработка ошибок
- Простой фронтенд

Приложение готово к использованию и может служить основой для более сложных систем управления курсами.</content>
<parameter name="filePath">c:\JAVA LAB\CourseAdmin_Guide.md