'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  const navLinks = [
    { href: '/employers', label: 'Employers' },
    { href: '/jobs', label: 'Jobs' },
    { href: '/permanent-register', label: 'Register' },
    { href: '/contact', label: 'Contact' },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-neutral-white border-b border-neutral-light shadow-sm">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded-sm"
          >
            <Image
              src="/dame-logo.svg"
              alt="Dame Recruitment"
              width={380}
              height={70}
              className="h-9 md:h-12 w-auto"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <div key={link.href} className="relative">
                <Link
                  href={link.href}
                  className={`font-body transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded-sm px-2 py-1 ${
                    pathname === link.href || pathname.startsWith(link.href + '/')
                      ? 'text-primary-red font-medium'
                      : 'text-charcoal hover:text-primary-red'
                  }`}
                >
                  {link.label}
                </Link>
              </div>
            ))}
            
            {/* Primary CTA */}
            <Link
              href="/post-job"
              className="bg-primary-red text-white px-6 py-2 rounded-lg font-body font-medium hover:bg-primary-red/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2"
            >
              Post a Job
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 text-charcoal hover:text-primary-red transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded-sm"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={toggleMenu}>
          <div 
            className="absolute right-0 top-0 h-full w-80 max-w-full bg-neutral-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col h-full">
              {/* Mobile Menu Header */}
              <div className="flex justify-between items-center p-6 border-b border-neutral-light">
                <span className="font-heading font-bold text-lg text-charcoal">
                  Menu
                </span>
                <button
                  onClick={toggleMenu}
                  className="p-2 text-charcoal hover:text-primary-red transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded-sm"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Mobile Menu Links */}
              <div className="flex-1 py-6">
                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <div key={link.href}>
                      <Link
                        href={link.href}
                        onClick={toggleMenu}
                        className={`block px-6 py-3 font-body transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-inset ${
                          pathname === link.href || pathname.startsWith(link.href + '/')
                            ? 'bg-neutral-light text-primary-red font-medium'
                            : 'text-charcoal hover:bg-neutral-light hover:text-primary-red'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Mobile CTA */}
                <div className="px-6 pt-6">
                  <Link
                    href="/post-job"
                    onClick={toggleMenu}
                    className="block w-full bg-primary-red text-white text-center px-6 py-3 rounded-lg font-body font-medium hover:bg-primary-red/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2"
                  >
                    Post a Job
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
