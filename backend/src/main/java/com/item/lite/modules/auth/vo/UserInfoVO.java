package com.item.lite.modules.auth.vo;

import lombok.Data;

@Data
public class UserInfoVO {

    private Long id;
    private String username;
    private String realName;
    private String email;
    private String roleCode;
}
