package com.item.lite.modules.requirement.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;

@Data
@TableName("pm_requirement")
public class Requirement {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long productId;
    private Long projectId;
    private Long versionId;
    private String title;
    private String description;
    private String priority;
    private String status;
    private BigDecimal estimateHours;
    private Long createBy;
}
