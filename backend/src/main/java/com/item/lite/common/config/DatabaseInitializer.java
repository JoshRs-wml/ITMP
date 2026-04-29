package com.item.lite.common.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;

    public DatabaseInitializer(JdbcTemplate jdbcTemplate, PasswordEncoder passwordEncoder) {
        this.jdbcTemplate = jdbcTemplate;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        createTables();
        seedUsers();
        seedBusinessData();
    }

    private void createTables() {
        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS sys_user (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    username VARCHAR(64) NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    real_name VARCHAR(64),
                    email VARCHAR(128),
                    role_code VARCHAR(64),
                    status INT DEFAULT 1,
                    UNIQUE KEY uk_sys_user_username (username)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_product (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    name VARCHAR(128) NOT NULL,
                    description VARCHAR(500),
                    owner_id BIGINT,
                    status INT DEFAULT 1
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_project (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    name VARCHAR(128) NOT NULL,
                    description VARCHAR(500),
                    owner_id BIGINT,
                    start_time DATETIME,
                    end_time DATETIME,
                    status VARCHAR(32)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_project_member (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    project_id BIGINT NOT NULL,
                    user_id BIGINT NOT NULL,
                    project_role VARCHAR(32),
                    KEY idx_pm_project_member_project_id (project_id)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_version (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    product_id BIGINT,
                    project_id BIGINT,
                    version_code VARCHAR(64) NOT NULL,
                    version_name VARCHAR(128) NOT NULL,
                    goal VARCHAR(255),
                    description VARCHAR(500),
                    owner_id BIGINT,
                    plan_start_time DATETIME,
                    plan_end_time DATETIME,
                    release_time DATETIME,
                    status VARCHAR(32),
                    create_by BIGINT
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_requirement (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    product_id BIGINT NOT NULL,
                    project_id BIGINT,
                    version_id BIGINT,
                    title VARCHAR(255) NOT NULL,
                    description VARCHAR(1000),
                    priority VARCHAR(16),
                    status VARCHAR(32),
                    estimate_hours DECIMAL(10,2) DEFAULT 0,
                    create_by BIGINT
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_requirement_history (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    requirement_id BIGINT NOT NULL,
                    field_name VARCHAR(64),
                    old_value VARCHAR(1000),
                    new_value VARCHAR(1000),
                    change_by BIGINT,
                    change_time DATETIME,
                    KEY idx_pm_requirement_history_requirement_id (requirement_id)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_task (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    project_id BIGINT NOT NULL,
                    requirement_id BIGINT,
                    version_id BIGINT,
                    title VARCHAR(255) NOT NULL,
                    description VARCHAR(1000),
                    assignee_id BIGINT,
                    priority VARCHAR(16),
                    status VARCHAR(32),
                    start_time DATETIME,
                    end_time DATETIME,
                    due_time DATETIME,
                    work_hours DECIMAL(10,2) DEFAULT 0,
                    create_by BIGINT
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_task_comment (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    task_id BIGINT NOT NULL,
                    content VARCHAR(1000) NOT NULL,
                    create_by BIGINT,
                    KEY idx_pm_task_comment_task_id (task_id)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_action_log (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    module_name VARCHAR(64) NOT NULL,
                    target_id BIGINT NOT NULL,
                    action_type VARCHAR(64),
                    field_name VARCHAR(64),
                    old_value VARCHAR(1000),
                    new_value VARCHAR(1000),
                    operator_id BIGINT,
                    create_time DATETIME,
                    KEY idx_pm_action_log_target (module_name, target_id)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_version_release_log (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    version_id BIGINT NOT NULL,
                    log_content VARCHAR(2000),
                    release_user_id BIGINT,
                    release_time DATETIME,
                    KEY idx_pm_version_release_log_version_id (version_id)
                )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS pm_attachment (
                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                    module_name VARCHAR(32) NOT NULL,
                    target_id BIGINT NOT NULL,
                    file_name VARCHAR(255) NOT NULL,
                    storage_name VARCHAR(255) NOT NULL,
                    storage_path VARCHAR(500) NOT NULL,
                    content_type VARCHAR(128),
                    file_size BIGINT DEFAULT 0,
                    create_by BIGINT,
                    create_time DATETIME,
                    KEY idx_pm_attachment_target (module_name, target_id)
                )
                """);
    }

    private void seedUsers() {
        String password = passwordEncoder.encode("123456");
        jdbcTemplate.update("""
                REPLACE INTO sys_user (id, username, password, real_name, email, role_code, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, 1L, "admin", password, "系统管理员", "admin@item.local", "ADMIN", 1);
        jdbcTemplate.update("""
                REPLACE INTO sys_user (id, username, password, real_name, email, role_code, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, 2L, "pm", password, "产品经理", "pm@item.local", "PM", 1);
        jdbcTemplate.update("""
                REPLACE INTO sys_user (id, username, password, real_name, email, role_code, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, 3L, "dev", password, "开发工程师", "dev@item.local", "MEMBER", 1);
    }

    private void seedBusinessData() {
        jdbcTemplate.update("""
                REPLACE INTO pm_product (id, name, description, owner_id, status)
                VALUES (?, ?, ?, ?, ?)
                """, 1L, "ITEM 项目管理平台", "轻量级IT项目管理系统", 2L, 1);

        jdbcTemplate.update("""
                REPLACE INTO pm_project (id, name, description, owner_id, start_time, end_time, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, 1L, "ITEM V1 版本发布", "交付登录及首批项目管理功能", 2L,
                "2026-04-21 09:00:00", "2026-04-30 18:00:00", "IN_PROGRESS");

        jdbcTemplate.update("""
                REPLACE INTO pm_project_member (id, project_id, user_id, project_role)
                VALUES (?, ?, ?, ?)
                """, 1L, 1L, 2L, "PM");

        jdbcTemplate.update("""
                REPLACE INTO pm_project_member (id, project_id, user_id, project_role)
                VALUES (?, ?, ?, ?)
                """, 2L, 1L, 3L, "DEV");

        jdbcTemplate.update("""
                REPLACE INTO pm_version (
                    id, product_id, project_id, version_code, version_name, goal, description,
                    owner_id, plan_start_time, plan_end_time, release_time, status, create_by
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, 1L, 1L, 1L, "v1.0.0", "首次发布", "登录、追踪与发布流程",
                "交付首批可用页面与API", 2L, "2026-04-21 09:00:00", "2026-04-30 18:00:00",
                null, "IN_DEV", 1L);

        jdbcTemplate.update("""
                REPLACE INTO pm_requirement (
                    id, product_id, project_id, version_id, title, description, priority, status, estimate_hours, create_by
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, 1L, 1L, 1L, 1L, "管理员可登录并查看工作台",
                "作为管理员，我希望在登录后能查看项目、任务及版本概览。", "P1",
                "IN_DEV", 8.00, 2L);

        jdbcTemplate.update("""
                REPLACE INTO pm_requirement_history (
                    id, requirement_id, field_name, old_value, new_value, change_by, change_time
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """, 1L, 1L, "status", "PENDING_REVIEW", "IN_DEV", 2L, "2026-04-22 10:00:00");

        jdbcTemplate.update("""
                REPLACE INTO pm_task (
                    id, project_id, requirement_id, version_id, title, description, assignee_id,
                    priority, status, start_time, end_time, due_time, work_hours, create_by
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, 1L, 1L, 1L, 1L, "完成登录功能联调", "对接登录、鉴权及当前用户信息API", 3L,
                "P1", "DOING", "2026-04-22 09:00:00", null, "2026-04-26 18:00:00", 6.00, 2L);

        jdbcTemplate.update("""
                REPLACE INTO pm_task_comment (id, task_id, content, create_by)
                VALUES (?, ?, ?, ?)
                """, 1L, 1L, "后端接口已准备好，可供前端联调。", 3L);

        jdbcTemplate.update("""
                REPLACE INTO pm_version_release_log (id, version_id, log_content, release_user_id, release_time)
                VALUES (?, ?, ?, ?, ?)
                """, 1L, 1L, "用于版本页面展示的初始发布日志示例。", 1L, "2026-04-23 18:00:00");
    }
}
