
import { useState } from 'react'
import { motion } from 'motion/react'

import {
  ArrowUpRight,
  Code2,
  Rocket,
  Palette,
  Camera,
  Users,
  CalendarDays,
  Compass,
  Sparkles
} from 'lucide-react'

import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import { ThemeProvider } from '../context/ThemeContext'

const clubs = [
  {
    name: 'Technology & Innovation',
    category: 'Technology',
    description: 'Build ideas, explore technology and create something extraordinary.',
    image: 'photo-1516321318423-f06f85e504b3',
    Icon: Code2,
    label: 'BUILD THE FUTURE'
  },
  {
    name: 'Entrepreneurship',
    category: 'Entrepreneurship',
    description: 'Turn ambitious ideas into meaningful projects and ventures.',
    image: 'photo-1556761175-b413da4baf72',
    Icon: Rocket,
    label: 'DREAM BIG'
  },
  {
    name: 'Arts & Creativity',
    category: 'Creative',
    description: 'Express yourself through design, creativity and imagination.',
    image: 'photo-1513364776144-60967b0f800f',
    Icon: Palette,
    label: 'CREATE WITHOUT LIMITS'
  },
  {
    name: 'Photography',
    category: 'Creative',
    description: 'Capture moments, tell stories and see the world differently.',
    image: 'photo-1516035069371-29a1b244cc32',
    Icon: Camera,
    label: 'CAPTURE THE MOMENT'
  }
]

const categories = [
  'All',
  'Technology',
  'Entrepreneurship',
  'Creative'
]

const features = [
  {
    Icon: Compass,
    number: '01',
    title: 'Discover your passion',
    description: 'Explore different communities and find people who share your interests.'
  },
  {
    Icon: Users,
    number: '02',
    title: 'Connect with people',
    description: 'Meet students, build friendships and become part of something bigger.'
  },
  {
    Icon: CalendarDays,
    number: '03',
    title: 'Make every moment count',
    description: 'Discover events, participate in activities and create lasting memories.'
  }
]

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('All')

  const filteredClubs =
    activeCategory === 'All'
      ? clubs
      : clubs.filter(club => club.category === activeCategory)

  return (
    <ThemeProvider>
      <>
        <Navbar />

        <main>

          {/* ANIMATED HERO AND LOGIN */}

          <Hero />

          {/* CLUB DISCOVERY */}

          <section className="clubs-section" id="clubs">

            <div className="section-container">

              <motion.div
                className="section-heading"
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >

                <div>

                  <span className="section-eyebrow">
                    <Sparkles size={14} />
                    FIND YOUR COMMUNITY
                  </span>

                  <h2>
                    There's a place
                    <span> for everyone.</span>
                  </h2>

                  <p>
                    From technology to creativity, discover communities
                    where your interests can turn into something greater.
                  </p>

                </div>

                <a href="#join" className="text-link">
                  Join our community
                  <ArrowUpRight size={18} />
                </a>

              </motion.div>

              {/* CATEGORY FILTERS */}

              <div className="filter-list">

                {categories.map(category => (

                  <motion.button
                    key={category}
                    type="button"
                    className={`filter-button ${
                      activeCategory === category ? 'active' : ''
                    }`}
                    onClick={() => setActiveCategory(category)}
                    whileTap={{ scale: 0.94 }}
                  >
                    {category}
                  </motion.button>

                ))}

              </div>

              {/* CLUB CARDS */}

              <motion.div
                className="club-grid"
                layout
              >

                {filteredClubs.map((club, index) => {

                  const ClubIcon = club.Icon

                  return (

                    <motion.article
                      className="club-card"
                      key={club.name}
                      layout
                      initial={{
                        opacity: 0,
                        y: 25,
                        scale: 0.97
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                        scale: 1
                      }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.08
                      }}
                      whileHover={{
                        y: -8,
                        scale: 1.015
                      }}
                    >

                      <div className="club-image">

                        <img
                          src={`https://images.unsplash.com/${club.image}?auto=format&fit=crop&w=800&q=80`}
                          alt={club.name}
                          loading="lazy"
                        />

                        <span className="club-image-label">
                          {club.label}
                        </span>

                        <span className="club-category">
                          {club.category}
                        </span>

                      </div>

                      <div className="club-card-content">

                        <div className="club-icon">
                          <ClubIcon size={21} />
                        </div>

                        <h3>{club.name}</h3>

                        <p>{club.description}</p>

                        <a href="#join" className="club-card-link">
                          Discover community
                          <ArrowUpRight size={17} />
                        </a>

                      </div>

                    </motion.article>

                  )

                })}

              </motion.div>

              <p className="demo-note">
                Illustrative community categories for the ClubSphere prototype.
              </p>

            </div>

          </section>

          {/* WHY CLUBSPHERE */}

          <section
            className="why-section"
            id="why-clubsphere"
          >

            <div className="section-container">

              <motion.div
                className="why-heading"
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65 }}
              >

                <span className="section-eyebrow light-eyebrow">
                  WHY CLUBSPHERE?
                </span>

                <h2>
                  Your college life deserves
                  <span> more than classrooms.</span>
                </h2>

                <p>
                  Everything that makes campus life exciting,
                  connected and memorable — brought together.
                </p>

              </motion.div>

              {/* FEATURE CARDS */}

              <div className="feature-grid">

                {features.map((feature, index) => {

                  const FeatureIcon = feature.Icon

                  return (

                    <motion.article
                      className="feature-card"
                      key={feature.number}
                      initial={{
                        opacity: 0,
                        y: 35
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0
                      }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.55,
                        delay: index * 0.12
                      }}
                      whileHover={{
                        y: -8,
                        scale: 1.02
                      }}
                    >

                      <div className="feature-top">

                        <span>{feature.number}</span>

                        <div className="feature-icon">
                          <FeatureIcon size={23} />
                        </div>

                      </div>

                      <h3>{feature.title}</h3>

                      <p>{feature.description}</p>

                      <span className="feature-line" />

                    </motion.article>

                  )

                })}

              </div>

            </div>

          </section>

          {/* COMMUNITY CTA */}

          <section className="join-section" id="join">

            <motion.div
              className="join-card"
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >

              <div className="join-content">

                <span className="section-eyebrow">
                  YOUR NEXT CHAPTER STARTS HERE
                </span>

                <h2>
                  Find your people.
                  <span> Find your sphere.</span>
                </h2>

                <p>
                  Your campus is full of possibilities.
                  Discover the communities waiting for you.
                </p>

                <a href="#clubs" className="primary-button">
                  Explore communities
                  <ArrowUpRight size={18} />
                </a>

              </div>

              {/* ANIMATED ORBIT */}

              <div className="join-decoration">

                <motion.div
                  className="join-orbit orbit-one"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 25,
                    repeat: Infinity,
                    ease: 'linear'
                  }}
                />

                <motion.div
                  className="join-orbit orbit-two"
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: 'linear'
                  }}
                />

                <motion.div
                  className="join-center"
                  animate={{
                    y: [0, -10, 0],
                    rotate: [-10, 0, -10]
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                >
                  <Sparkles size={50} />
                </motion.div>

              </div>

            </motion.div>

          </section>

        </main>

        {/* FOOTER */}

        <footer className="site-footer">

          <div className="footer-container">

            <a href="#home" className="brand footer-brand">

              <span className="brand-mark">
                <span />
                <span />
                <span />
              </span>

              <span className="brand-name">
                club<span>sphere</span>
              </span>

            </a>

            <p>
              Your Campus. Your Community. Your Sphere.
            </p>

            <div className="footer-bottom">

              <span>
                © 2026 ClubSphere. All rights reserved.
              </span>

              <span>
                Built for campus communities.
              </span>

            </div>

          </div>

        </footer>

      </>
    </ThemeProvider>
  )
}
