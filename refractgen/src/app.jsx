import React from 'react'
import { Header, Footer } from './ui.jsx'
import { Home, Demo } from './home.jsx'
import { Docs, Info, Pricing } from './content.jsx'
import { Auth, Join } from './auth.jsx'
import { Workspace } from './workspace.jsx'
export function App({ path }) {
  if (path === '/app') return <Workspace />
  let page
  if (path === '/')
    page = (
      <main>
        <Home />
      </main>
    )
  else if (path === '/demo') page = <Demo />
  else if (path === '/docs') page = <Docs />
  else if (path === '/pricing') page = <Pricing />
  else if (
    ['/privacy', '/terms', '/contact', '/company', '/security'].includes(path)
  )
    page = <Info path={path} />
  else if (['/register', '/recover', '/login'].includes(path))
    page = <Auth path={path} />
  else if (path === '/join') page = <Join />
  else
    page = (
      <main className="light page">
        <div className="wrap">
          <h1>Page not found</h1>
          <p>This address doesn’t point to a RefractGen page.</p>
          <a href="/" className="btn gold">
            Return home
          </a>
        </div>
      </main>
    )
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header />
      <div id="content" tabIndex="-1">
        {page}
      </div>
      <Footer />
    </>
  )
}
