import { useRef } from 'react'

const TOOLS = [['bold', 'Bold'], ['italic', 'Italic'], ['underline', 'Underline'], ['insertUnorderedList', 'Bullets'], ['insertOrderedList', 'Numbers']]

export default function RichTextEditor({ onChange }) {
  const box = useRef(null)
  function format(command) {
    box.current.focus()
    document.execCommand(command)
    onChange(box.current.innerHTML)
  }
  return <div className="editor">
    <div className="editor-tools">{TOOLS.map(([command, label]) =>
      <button key={command} type="button" onMouseDown={e => e.preventDefault()} onClick={() => format(command)}>{label}</button>)}</div>
    <div ref={box} className="editor-box rich-text" contentEditable role="textbox" aria-multiline="true" aria-label="Job description" onInput={e => onChange(e.currentTarget.innerHTML)} />
  </div>
}
