package com.item.lite.modules.project.entity;

import com.alibaba.excel.annotation.ExcelProperty;
import com.alibaba.excel.annotation.format.DateTimeFormat;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ProjectExcelDTO {

    @ExcelProperty("编号")
    private Long id;

    @ExcelProperty("项目名称")
    private String name;

    @ExcelProperty("描述")
    private String description;

    @ExcelProperty("负责人ID")
    private Long ownerId;

    @ExcelProperty("状态")
    private String status;

    @ExcelProperty("开始时间")
    @DateTimeFormat("yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @ExcelProperty("结束时间")
    @DateTimeFormat("yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;
}