// TitleBar.jsx
import { Setting2 } from 'iconsax-reactjs'
import React, { useEffect, useState } from 'react'

export default function TitleBar({ setSettingsModalOpen }:{ setSettingsModalOpen : (value:boolean)=> void}) {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    // initial check
    window.api.isMaximized().then((v) => setIsMaximized(v))

    // set up listeners from preload (these call the callbacks with event arg)
    const onMax = () => setIsMaximized(true)
    const onUnmax = () => setIsMaximized(false)

    window.api.onMaximize(onMax)
    window.api.onUnmaximize(onUnmax)

    // cleanup: remove listeners (ipcRenderer in preload didn't give removal; if you implement remove listener,
    // make sure to use it. For demo, we leave it)
    return () => {
      // If you add ipcRenderer.removeListener in preload, call it here.
    }
  }, [])

  const minimize = () => window.api.minimize()
  const toggleMaximize = () => window.api.toggleMaximize()
  const close = () => window.api.close()

  return (
<div className="w-full h-10 flex items-center justify-between px-2 bg-green-950 relative z-30"
         style={{ WebkitUserSelect: 'none' }}>
      {/* Left side: draggable title area */}
      <div className="flex items-center gap-3" >
        <div style={{ 
          fontFamily: "'Luckiest Guy', 'Fredoka One', sans-serif",
          }} className="ml-2 text-[15px] text-white  ">Aquarius Rush</div>
      </div>
      {/* Right side: window controls — must be no-drag */}
      <div className="flex items-center" >
                  {/* ⚙️ Settings Button */}
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="h-8 w-8 rounded hover:bg-gray-200 flex items-center justify-center mx-1"
          >
            <Setting2 className='h-5 text-gray-200 w-5 ' variant="Bold" />
          </button>
        <button
          onClick={minimize}
          className="h-8 w-8 rounded hover:bg-gray-200 text-white flex items-center justify-center"
          aria-label="minimize"
        >
          <svg width="10" height="2" viewBox="0 0 10 2" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="10" height="2" rx="1" fill="currentColor" />
          </svg>
        </button>

        <button
          onClick={toggleMaximize}
          className="h-8 w-8 rounded hover:bg-gray-200 text-white flex items-center justify-center mx-1"
          aria-label="maximize"
        >
          {isMaximized ? (
            // restore icon
            <svg width="10" height="10" viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 4V1h6v3H1zM9 9H3V6h6v3z" stroke="currentColor" strokeWidth="0.8" fill="none"/>
            </svg>
          ) : (
            // maximize icon
            <svg width="12" height="12" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="10" height="10" stroke="currentColor" strokeWidth="0.8" fill="none"/>
            </svg>
          )}
        </button>

        <button
          onClick={close}
          className="h-8 w-8 rounded hover:bg-red-500 text-white hover:text-white flex items-center justify-center"
          aria-label="close"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
