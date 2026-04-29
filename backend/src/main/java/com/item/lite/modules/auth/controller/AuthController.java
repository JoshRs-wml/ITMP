package com.item.lite.modules.auth.controller;

import com.item.lite.common.response.Result;
import com.item.lite.common.security.LoginUser;
import com.item.lite.modules.auth.dto.LoginRequest;
import com.item.lite.modules.auth.service.AuthService;
import com.item.lite.modules.auth.vo.LoginVO;
import com.item.lite.modules.auth.vo.UserInfoVO;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public Result<LoginVO> login(@Valid @RequestBody LoginRequest request) {
        return Result.success(authService.login(request));
    }

    @GetMapping("/me")
    public Result<UserInfoVO> me(Authentication authentication) {
        LoginUser loginUser = (LoginUser) authentication;
        return Result.success(authService.currentUser(loginUser.getUserId()));
    }
}
