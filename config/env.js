// 环境配置
const envMap = {
  development: {
    name: 'development',
    baseUrl: 'http://localhost:8080/api'
  },
  test: {
    name: 'test',
    baseUrl: 'http://localhost:8080/api'
  },
  production: {
    name: 'production',
    baseUrl: 'http://localhost:8080/api'
  }
};

const DEFAULT_ENV = 'development';
const ENV_STORAGE_KEY = '__API_ENV__';

const safeGetEnvVersion = () => {
  try {
    const account = wx.getAccountInfoSync && wx.getAccountInfoSync();
    return account && account.miniProgram && account.miniProgram.envVersion;
  } catch (err) {
    return '';
  }
};

const mapWxEnvVersion = (envVersion) => {
  if (envVersion === 'release') return 'production';
  if (envVersion === 'trial') return 'test';
  return 'development';
};

export const getCurrentEnvName = () => {
  // 优先读取手动覆盖环境，便于本地联调切换。
  const customEnv = wx.getStorageSync(ENV_STORAGE_KEY);
  if (customEnv && envMap[customEnv]) {
    return customEnv;
  }
  return mapWxEnvVersion(safeGetEnvVersion());
};

export const getEnvConfig = () => {
  const envName = getCurrentEnvName();
  return envMap[envName] || envMap[DEFAULT_ENV];
};

export const setCustomEnv = (envName) => {
  if (!envMap[envName]) {
    throw new Error(`Unknown env: ${envName}`);
  }
  wx.setStorageSync(ENV_STORAGE_KEY, envName);
};

export const clearCustomEnv = () => {
  wx.removeStorageSync(ENV_STORAGE_KEY);
};

export default getEnvConfig();
