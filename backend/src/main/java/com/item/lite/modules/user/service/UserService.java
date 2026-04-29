package com.item.lite.modules.user.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.user.entity.SysUser;
import com.item.lite.modules.user.mapper.SysUserMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final SysUserMapper sysUserMapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(SysUserMapper sysUserMapper, PasswordEncoder passwordEncoder) {
        this.sysUserMapper = sysUserMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public PageResult<SysUser> list(Long pageNum, Long pageSize) {
        Page<SysUser> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        sysUserMapper.selectPage(page, new LambdaQueryWrapper<SysUser>().orderByDesc(SysUser::getId));
        return PageResult.of(page);
    }

    public SysUser getById(Long id) {
        return sysUserMapper.selectById(id);
    }

    public void save(SysUser user) {
        user.setId(null);
        SysUser exists = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, user.getUsername())
                .last("limit 1"));
        if (exists != null) {
            throw new RuntimeException("Username already exists");
        }
        if (user.getStatus() == null) {
            user.setStatus(1);
        }
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode("123456"));
        } else {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        sysUserMapper.insert(user);
    }

    public void update(SysUser user) {
        SysUser dbUser = sysUserMapper.selectById(user.getId());
        if (dbUser == null) {
            throw new RuntimeException("User not found");
        }
        if (user.getUsername() != null && !user.getUsername().equals(dbUser.getUsername())) {
            throw new RuntimeException("Username cannot be changed");
        }
        dbUser.setRealName(user.getRealName());
        dbUser.setEmail(user.getEmail());
        dbUser.setRoleCode(user.getRoleCode());
        if (user.getStatus() != null) {
            dbUser.setStatus(user.getStatus());
        }
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            dbUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        sysUserMapper.updateById(dbUser);
    }

    public void updateStatus(Long id, Integer status) {
        SysUser user = sysUserMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("User not found");
        }
        user.setStatus(status);
        sysUserMapper.updateById(user);
    }
}
