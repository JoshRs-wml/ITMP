package com.item.lite.modules.auth.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.item.lite.common.security.JwtTokenUtil;
import com.item.lite.modules.auth.dto.LoginRequest;
import com.item.lite.modules.auth.vo.LoginVO;
import com.item.lite.modules.auth.vo.UserInfoVO;
import com.item.lite.modules.user.entity.SysUser;
import com.item.lite.modules.user.mapper.SysUserMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final SysUserMapper sysUserMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenUtil jwtTokenUtil;

    public AuthService(SysUserMapper sysUserMapper, PasswordEncoder passwordEncoder, JwtTokenUtil jwtTokenUtil) {
        this.sysUserMapper = sysUserMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    public LoginVO login(LoginRequest request) {
        SysUser user = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, request.getUsername())
                .last("limit 1"));
        if (user == null) {
            throw new RuntimeException("User not found");
        }
        if (user.getStatus() == null || user.getStatus() != 1) {
            throw new RuntimeException("Account disabled");
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }
        return new LoginVO(jwtTokenUtil.generateToken(user.getId(), user.getUsername(), user.getRoleCode()));
    }

    public UserInfoVO currentUser(Long userId) {
        SysUser user = sysUserMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("User not found");
        }
        UserInfoVO vo = new UserInfoVO();
        vo.setId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setRealName(user.getRealName());
        vo.setEmail(user.getEmail());
        vo.setRoleCode(user.getRoleCode());
        return vo;
    }
}
