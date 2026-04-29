const fs = require('fs');
const path = require('path');

const basePath = 'D:/Trae/pgm/ITEM/backend/src/main/java/com/item/lite/common/log';
fs.mkdirSync(basePath, { recursive: true });

// Entity
fs.writeFileSync(path.join(basePath, 'ActionLog.java'), `package com.item.lite.common.log;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("pm_action_log")
public class ActionLog {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String moduleName;
    private Long targetId;
    private String actionType;
    private String fieldName;
    private String oldValue;
    private String newValue;
    private Long operatorId;
    private LocalDateTime createTime;
}
`);

// Mapper
fs.writeFileSync(path.join(basePath, 'ActionLogMapper.java'), `package com.item.lite.common.log;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ActionLogMapper extends BaseMapper<ActionLog> {
}
`);

// Service
fs.writeFileSync(path.join(basePath, 'ActionLogService.java'), `package com.item.lite.common.log;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ActionLogService {

    private final ActionLogMapper actionLogMapper;

    public ActionLogService(ActionLogMapper actionLogMapper) {
        this.actionLogMapper = actionLogMapper;
    }

    public void log(String module, Long targetId, String action, String field, String oldVal, String newVal, Long operatorId) {
        ActionLog log = new ActionLog();
        log.setModuleName(module);
        log.setTargetId(targetId);
        log.setActionType(action);
        log.setFieldName(field);
        log.setOldValue(oldVal);
        log.setNewValue(newVal);
        log.setOperatorId(operatorId);
        log.setCreateTime(LocalDateTime.now());
        actionLogMapper.insert(log);
    }

    public List<ActionLog> listByTarget(String module, Long targetId) {
        return actionLogMapper.selectList(new LambdaQueryWrapper<ActionLog>()
                .eq(ActionLog::getModuleName, module)
                .eq(ActionLog::getTargetId, targetId)
                .orderByDesc(ActionLog::getId));
    }
}
`);

// Controller
fs.writeFileSync(path.join(basePath, 'ActionLogController.java'), `package com.item.lite.common.log;

import com.item.lite.common.response.Result;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
public class ActionLogController {

    private final ActionLogService actionLogService;

    public ActionLogController(ActionLogService actionLogService) {
        this.actionLogService = actionLogService;
    }

    @GetMapping
    public Result<List<ActionLog>> list(@RequestParam String module, @RequestParam Long targetId) {
        return Result.success(actionLogService.listByTarget(module, targetId));
    }
}
`);

console.log("ActionLog created.");
