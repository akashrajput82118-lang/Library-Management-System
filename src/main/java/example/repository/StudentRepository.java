package example.repository;

import example.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmailIgnoreCase(String email);

    Optional<Student> findByUser_UserId(Long userId);

    boolean existsByUser_UserId(Long userId);

    Optional<Student> findByEmailIgnoreCase(String email);

    List<Student> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name, String email);

    Page<Student> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name, String email, Pageable pageable);
}