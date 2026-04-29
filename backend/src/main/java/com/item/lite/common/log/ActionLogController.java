package com.item.lite.common.log;

import com.item.lite.common.response.Result;
import com.item.lite.common.response.PageResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/logs")
public class ActionLogController {

    private final ActionLogService actionLogService;

    public ActionLogController(ActionLogService actionLogService) {
        this.actionLogService = actionLogService;
    }

    @GetMapping
    public Result<PageResult<ActionLog>> list(@RequestParam String module,
                                              @RequestParam Long targetId,
                                              @RequestParam(required = false) Long pageNum,
                                              @RequestParam(required = false) Long pageSize) {
        return Result.success(actionLogService.listByTarget(module, targetId, pageNum, pageSize));
    }
}
