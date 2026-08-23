import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '5rpf7hcb',
    dataset: 'production'
  },
  deployment: {
    autoUpdates: true,
  },
  typegen: {
    enabled: true,
    path: '../website/src/**/*.{ts,tsx,js,jsx}',
    schema: 'schema.json',
    generates: '../website/sanity.types.ts',
    overloadClientMethods: true,
  },
})
