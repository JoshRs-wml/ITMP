const fs = require('fs');

// ====== 1. Backend Changes ======
// 1.1 Task Service
let taskServicePath = 'D:/Trae/pgm/ITEM/backend/src/main/java/com/item/lite/modules/task/service/TaskService.java';
let taskServiceContent = fs.readFileSync(taskServicePath, 'utf-8');
if (!taskServiceContent.includes('ActionLogService actionLogService')) {
    taskServiceContent = taskServiceContent.replace(
        'private final TaskCommentMapper taskCommentMapper;',
        'private final TaskCommentMapper taskCommentMapper;\n    private final com.item.lite.common.log.ActionLogService actionLogService;'
    ).replace(
        'public TaskService(TaskMapper taskMapper, TaskCommentMapper taskCommentMapper) {',
        'public TaskService(TaskMapper taskMapper, TaskCommentMapper taskCommentMapper, com.item.lite.common.log.ActionLogService actionLogService) {'
    ).replace(
        'this.taskCommentMapper = taskCommentMapper;',
        'this.taskCommentMapper = taskCommentMapper;\n        this.actionLogService = actionLogService;'
    ).replace(
        'public void update(Task task) {',
        `public void updateStatus(Long id, String status, Long userId) {
        Task db = taskMapper.selectById(id);
        if (db == null) return;
        String oldStatus = db.getStatus();
        db.setStatus(status);
        if ("DONE".equals(status) && db.getEndTime() == null) {
            db.setEndTime(java.time.LocalDateTime.now());
        }
        if ("DOING".equals(status) && db.getStartTime() == null) {
            db.setStartTime(java.time.LocalDateTime.now());
        }
        taskMapper.updateById(db);
        actionLogService.log("task", id, "更新状态", "status", oldStatus, status, userId);
    }

    public void update(Task task) {`
    );
    fs.writeFileSync(taskServicePath, taskServiceContent);
}

// 1.2 Task Controller
let taskControllerPath = 'D:/Trae/pgm/ITEM/backend/src/main/java/com/item/lite/modules/task/controller/TaskController.java';
let taskControllerContent = fs.readFileSync(taskControllerPath, 'utf-8');
if (!taskControllerContent.includes('@PutMapping("/{id}/status")')) {
    taskControllerContent = taskControllerContent.replace(
        'public Result<Void> update(@PathVariable Long id, @RequestBody Task task) {',
        `@PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch(Exception e){}
        taskService.updateStatus(id, body.get("status"), userId);
        return Result.success(null);
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Task task) {`
    );
    fs.writeFileSync(taskControllerPath, taskControllerContent);
}

// 1.3 Requirement Service
let reqServicePath = 'D:/Trae/pgm/ITEM/backend/src/main/java/com/item/lite/modules/requirement/service/RequirementService.java';
let reqServiceContent = fs.readFileSync(reqServicePath, 'utf-8');
if (!reqServiceContent.includes('ActionLogService actionLogService')) {
    reqServiceContent = reqServiceContent.replace(
        'private final RequirementHistoryMapper requirementHistoryMapper;',
        'private final RequirementHistoryMapper requirementHistoryMapper;\n    private final com.item.lite.common.log.ActionLogService actionLogService;'
    ).replace(
        'public RequirementService(RequirementMapper requirementMapper, RequirementHistoryMapper requirementHistoryMapper) {',
        'public RequirementService(RequirementMapper requirementMapper, RequirementHistoryMapper requirementHistoryMapper, com.item.lite.common.log.ActionLogService actionLogService) {'
    ).replace(
        'this.requirementHistoryMapper = requirementHistoryMapper;',
        'this.requirementHistoryMapper = requirementHistoryMapper;\n        this.actionLogService = actionLogService;'
    ).replace(
        'public void update(Requirement requirement) {',
        `public void updateStatus(Long id, String status, Long userId) {
        Requirement db = requirementMapper.selectById(id);
        if (db == null) return;
        String oldStatus = db.getStatus();
        db.setStatus(status);
        requirementMapper.updateById(db);
        actionLogService.log("requirement", id, "更新状态", "status", oldStatus, status, userId);
    }

    public void update(Requirement requirement) {`
    );
    fs.writeFileSync(reqServicePath, reqServiceContent);
}

// 1.4 Requirement Controller
let reqControllerPath = 'D:/Trae/pgm/ITEM/backend/src/main/java/com/item/lite/modules/requirement/controller/RequirementController.java';
let reqControllerContent = fs.readFileSync(reqControllerPath, 'utf-8');
if (!reqControllerContent.includes('@PutMapping("/{id}/status")')) {
    reqControllerContent = reqControllerContent.replace(
        'public Result<Void> update(@PathVariable Long id, @RequestBody Requirement requirement) {',
        `@PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch(Exception e){}
        requirementService.updateStatus(id, body.get("status"), userId);
        return Result.success(null);
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Requirement requirement) {`
    );
    fs.writeFileSync(reqControllerPath, reqControllerContent);
}

// 1.5 Version Service (Linkage)
let verServicePath = 'D:/Trae/pgm/ITEM/backend/src/main/java/com/item/lite/modules/version/service/VersionService.java';
let verServiceContent = fs.readFileSync(verServicePath, 'utf-8');
if (!verServiceContent.includes('ActionLogService actionLogService')) {
    verServiceContent = verServiceContent.replace(
        'private final TaskMapper taskMapper;',
        'private final TaskMapper taskMapper;\n    private final com.item.lite.common.log.ActionLogService actionLogService;'
    ).replace(
        'TaskMapper taskMapper) {',
        'TaskMapper taskMapper, com.item.lite.common.log.ActionLogService actionLogService) {'
    ).replace(
        'this.taskMapper = taskMapper;',
        'this.taskMapper = taskMapper;\n        this.actionLogService = actionLogService;'
    ).replace(
        'for (Requirement requirement : requirements) {',
        `for (Requirement requirement : requirements) {
            String oldStatus = requirement.getStatus();
            requirement.setStatus("RELEASED");
            requirementMapper.updateById(requirement);
            actionLogService.log("requirement", requirement.getId(), "发版联动", "status", oldStatus, "RELEASED", 1L);`
    );
    fs.writeFileSync(verServicePath, verServiceContent);
}

console.log("Backend API patched.");
