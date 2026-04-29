package com.item.lite.modules.task.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("pm_task_comment")
public class TaskComment {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long taskId;
    private String content;
    private Long createBy;
}
