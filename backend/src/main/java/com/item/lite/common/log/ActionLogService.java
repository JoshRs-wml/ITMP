package com.item.lite.common.log;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.common.response.PageResult;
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

    public PageResult<ActionLog> listByTarget(String module, Long targetId, Long pageNum, Long pageSize) {
        Page<ActionLog> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        actionLogMapper.selectPage(page, new LambdaQueryWrapper<ActionLog>()
                .eq(ActionLog::getModuleName, module)
                .eq(ActionLog::getTargetId, targetId)
                .orderByDesc(ActionLog::getId));
        return PageResult.of(page);
    }
}
