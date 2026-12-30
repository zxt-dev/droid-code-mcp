import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { lua, lauxlib, lualib, to_luastring, to_jsstring } = require('fengari');

export async function run({ code, stdin, timeoutMs }) {
  const L = lauxlib.luaL_newstate();
  lualib.luaL_openlibs(L);
  const out = [];
  lua.lua_pushjsfunction(L, L2 => {
    const n = lua.lua_gettop(L2);
    const parts = [];
    for (let i = 1; i <= n; i++) {
      parts.push(to_jsstring(lauxlib.luaL_tolstring(L2, i)));
      lua.lua_pop(L2, 1);
    }
    out.push(parts.join('\t'));
    return 0;
  });
  lua.lua_setglobal(L, to_luastring('print'));
  const ls = stdin ? stdin.split('\n').map(x => JSON.stringify(x)).join(',') : '';
  const pre = 'local __in={' + ls + '};local __i=0;io=io or {};io.read=function(f)__i=__i+1;local l=__in[__i];if l==nil then return nil end;if f=="n" or f=="*n" then return tonumber(l) end;return l end;' +
    'local __end=os.clock()+' + (timeoutMs / 1000) + ';debug.sethook(function() if os.clock()>__end then error("Stopped: the program ran too long") end end,"",100000);';
  let err = '';
  if (lauxlib.luaL_loadstring(L, to_luastring(pre + code)) !== lua.LUA_OK) {
    err = to_jsstring(lua.lua_tostring(L, -1));
  } else if (lua.lua_pcall(L, 0, 0, 0) !== lua.LUA_OK) {
    err = to_jsstring(lua.lua_tostring(L, -1));
  }
  return { stdout: out.join('\n'), stderr: err };
}
