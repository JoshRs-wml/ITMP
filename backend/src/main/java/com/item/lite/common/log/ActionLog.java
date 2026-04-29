package com.item.lite.common.log;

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
