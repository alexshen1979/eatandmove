<template>
  <view class="page">
    <view class="card doc">
      <text class="title">用户协议与隐私说明</text>
      <text>
        本产品是一般健康习惯工具，提供饮食和运动行为提醒，不提供医疗诊断、治疗或处方建议。
      </text>
      <text>
        有基础疾病、孕期、进食障碍史、严重肥胖或正在接受治疗的用户，应咨询医生。
      </text>
      <text>
        体重、腰围、饮食记录属于敏感信息。默认不向搭子展示体重、腰围、饮食详情或照片。
      </text>
      <text>
        你可以随时解绑搭子、关闭提醒或在“我的”页面删除数据。
      </text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.doc {
  display: flex;
  flex-direction: column;
  gap: 22rpx;

  text {
    color: #3c4f40;
    font-size: 28rpx;
    line-height: 1.7;
  }
}

.title {
  color: #18361f !important;
  font-size: 42rpx !important;
  font-weight: 900;
}
</style>
