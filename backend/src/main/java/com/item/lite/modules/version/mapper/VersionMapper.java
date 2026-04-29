package com.item.lite.modules.version.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.item.lite.modules.version.entity.Version;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;

@Mapper
public interface VersionMapper extends BaseMapper<Version> {
    @Insert("""
            INSERT INTO pm_version (
                product_id,
                project_id,
                version_code,
                version_name,
                goal,
                description,
                owner_id,
                plan_start_time,
                plan_end_time,
                release_time,
                status,
                create_by
            ) VALUES (
                #{productId},
                #{projectId},
                #{versionCode},
                #{versionName},
                #{goal},
                #{description},
                #{ownerId},
                #{planStartTime},
                #{planEndTime},
                #{releaseTime},
                #{status},
                #{createBy}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertVersion(Version version);
}
