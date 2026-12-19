import React, { useState } from 'react'
import { Dialog, DialogTitle, DialogContent, Button } from '@mui/material'

export function PrepFigure({
  src,
  alt,
  caption,
}: {
  src: string
  alt: string
  caption: string
}) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  if (failed) return <p>Illustration unavailable: {alt}</p>
  return (
    <figure style={{ margin: '16px auto', textAlign: 'center' }}>
      <button
        type="button"
        aria-label={`Enlarge: ${alt}`}
        onClick={() => setOpen(true)}
        style={{ cursor: 'zoom-in', width: '100%' }}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          style={{
            maxWidth: '100%',
            height: 'auto',
            margin: 'auto',
            borderRadius: 10,
          }}
        />
      </button>
      <figcaption>
        {caption}{' '}
        <Button size="small" onClick={() => setOpen(true)}>
          View fullscreen
        </Button>
      </figcaption>
      <Dialog
        fullScreen
        open={open}
        onClose={() => setOpen(false)}
        aria-label={alt}
      >
        <DialogTitle>
          <Button onClick={() => setOpen(false)}>Close</Button> {caption}
        </DialogTitle>
        <DialogContent dividers>
          <img
            src={src}
            alt={alt}
            style={{ maxWidth: 'none', margin: 'auto' }}
          />
        </DialogContent>
      </Dialog>
    </figure>
  )
}
