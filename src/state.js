// 全域可變狀態：多個模組都會重新指定這些變數（ES module 的 import 是唯讀的），所以放在 globalThis
globalThis.S = undefined;
globalThis.G = undefined;
globalThis.P = undefined;
globalThis.LAST = undefined;
globalThis.autoT = undefined;
globalThis.toastT = undefined;
globalThis.slotSig = undefined;
globalThis.VIEW = undefined;
globalThis.DPR = undefined;
globalThis.treeDirty = undefined;
