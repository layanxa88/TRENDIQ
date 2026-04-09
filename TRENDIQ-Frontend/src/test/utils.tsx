import React from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { MemoryRouter, MemoryRouterProps } from 'react-router-dom'

interface RenderWithRouterOptions extends RenderOptions {
  routerProps?: MemoryRouterProps
}

export function renderWithRouter(
  ui: React.ReactElement,
  { routerProps, ...renderOptions }: RenderWithRouterOptions = {}
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return <MemoryRouter {...routerProps}>{children}</MemoryRouter>
  }
  return render(ui, { wrapper: Wrapper, ...renderOptions })
}
