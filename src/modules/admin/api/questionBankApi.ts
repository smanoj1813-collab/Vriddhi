// src/modules/admin/api/questionBankApi.ts
//
// Barrel module. The implementation was split by domain into sibling files
// (questionCrud, platformPyqApi, paperLinking, questionStats,
// questionMetadata, paperObjects, reviewQueue) when the single file passed
// 1,400 lines; questionBankShared.ts holds the cross-domain helpers.
// Import paths for existing consumers are unchanged.

export * from './questionCrud';
export * from './platformPyqApi';
export * from './paperLinking';
export * from './questionStats';
export * from './questionMetadata';
export * from './paperObjects';
export * from './reviewQueue';
