/** Preview backgrounds, the default one first. */
export const BACKDROP_PRESETS = ['wallpaper', 'editorial', 'aurora', 'clean'] as const;
export type BackdropPreset = (typeof BACKDROP_PRESETS)[number];

export const BACKDROP_STORAGE_KEY = 'liquid-glass-ui:preview-backdrop';

export function isValidBackdropPreset(value: unknown): value is BackdropPreset {
  return BACKDROP_PRESETS.includes(value as BackdropPreset);
}

/** What the dark background makes of a stage, so that its glass and text are dark as well. */
export const DARK_STAGE_CLASSES = ['dark', 'text-white'];

/**
 * Runs in <head>, before anything is painted. The exported pages are the same for everyone and hold
 * every background; `<html data-backdrop>` picks the chosen one (see `[data-scene]` in global.css)
 * until React has read the setting itself. Stages turn dark as they are parsed.
 */
export const BACKDROP_SCRIPT = `(function(){try{
var root=document.documentElement,preset=localStorage.getItem(${JSON.stringify(BACKDROP_STORAGE_KEY)});
if(${JSON.stringify(BACKDROP_PRESETS)}.indexOf(preset)<0)return;
root.dataset.backdrop=preset;
if(preset!=="aurora")return;
var darken=function(){document.querySelectorAll("[data-backdrop-stage]").forEach(function(stage){stage.classList.add(${DARK_STAGE_CLASSES.map((name) => JSON.stringify(name)).join()})})};
var parsing=new MutationObserver(darken);
parsing.observe(root,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",function(){parsing.disconnect();darken()});
}catch(e){}})()`;
