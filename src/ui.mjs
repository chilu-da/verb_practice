// Customized from the MIT-licensed shadcn/ui New York Button and Input.
// See LICENSES/shadcn.txt. Server-render to static HTML; no React runtime on-device.
import {createElement as h} from 'react';
import {cva} from 'class-variance-authority';
const buttonVariants = cva('inline-flex items-center justify-center gap-2 rounded-control font-medium disabled:cursor-not-allowed disabled:opacity-45', {
  variants:{
    variant:{default:'bg-action text-action-ink hover:opacity-90', ghost:'bg-transparent text-foreground hover:bg-muted', secondary:'bg-muted text-foreground hover:bg-selected'},
    size:{default:'min-h-11 px-4 py-2', icon:'size-11 shrink-0'}
  }, defaultVariants:{variant:'default',size:'default'}
});
export function Button({className='',variant='default',size='default',...props}){
  return h('button',{'data-slot':'button','data-variant':variant,'data-size':size,type:'button',className:buttonVariants({variant,size,className}),...props});
}
export function Input({className='',type='text',...props}){
  return h('input',{type,'data-slot':'input',className:['h-12 w-full min-w-0 rounded-control border border-input bg-field px-4 text-base text-foreground placeholder:text-secondary disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted',className].filter(Boolean).join(' '),...props});
}
