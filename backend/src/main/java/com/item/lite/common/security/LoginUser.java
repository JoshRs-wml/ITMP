package com.item.lite.common.security;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

public class LoginUser extends UsernamePasswordAuthenticationToken {
    private final Long userId;
    private final String username;
    private final String roleCode;

    public LoginUser(Long userId, String username, String roleCode) {
        super(username, null, List.of(new SimpleGrantedAuthority("ROLE_" + roleCode)));
        this.userId = userId;
        this.username = username;
        this.roleCode = roleCode;
    }

    public Long getUserId() { return userId; }
    public String getUsername() { return username; }
    public String getRoleCode() { return roleCode; }
}
