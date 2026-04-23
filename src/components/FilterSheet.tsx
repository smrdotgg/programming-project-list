import { createEffect, Show } from "solid-js";
import { X } from "lucide-solid";
import type { JSX } from "solid-js";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  resultCount: number;
  children: JSX.Element;
}

export default function FilterSheet(props: Props) {
  createEffect(() => {
    if (props.isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  });

  return (
    <Show when={props.isOpen}>
      <div class="fixed inset-0 z-50 lg:hidden">
        {/* Backdrop */}
        <div 
          class="absolute inset-0 bg-black/50" 
          onClick={props.onClose}
        />
        
        {/* Sheet */}
        <div class="absolute bottom-0 left-0 right-0 max-h-[90vh] bg-white rounded-t-2xl flex flex-col">
          {/* Handle */}
          <div class="flex justify-center pt-3 pb-1" onClick={props.onClose}>
            <div class="w-10 h-1.5 rounded-full bg-slate-300" />
          </div>
          
          {/* Close button */}
          <div class="flex justify-end px-4">
            <button onClick={props.onClose} class="p-1 rounded-full hover:bg-slate-100">
              <X class="w-5 h-5 text-slate-500" />
            </button>
          </div>
          
          {/* Content */}
          <div class="flex-1 overflow-y-auto px-4 pb-4">
            {props.children}
          </div>
          
          {/* Footer */}
          <div class="shrink-0 bg-white border-t border-slate-200 p-4">
            <button
              onClick={props.onClose}
              class="w-full py-3 rounded-lg bg-slate-900 text-white font-medium text-sm"
            >
              {props.resultCount > 0 
                ? `Show ${props.resultCount} Results` 
                : "No results"}
            </button>
          </div>
        </div>
      </div>
    </Show>
  );
}
