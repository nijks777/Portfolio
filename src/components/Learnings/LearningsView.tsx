'use client';

import { motion, type Variants } from 'framer-motion';
import { Award, ExternalLink } from 'lucide-react';
import type { Certificate } from '@/lib/content/types';

export default function LearningsView({
  certificates,
}: {
  certificates: Certificate[];
}) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <div className="relative min-h-screen pt-20 pb-16 sm:pt-24 lg:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 text-center sm:mb-10"
        >
          <p className="text-accent mb-2 font-mono text-xs font-medium tracking-[0.18em] uppercase">
            Learning
          </p>
          <h1 className="text-fg-strong mb-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Certifications & Learning
          </h1>
          <p className="text-muted mx-auto max-w-2xl text-sm sm:text-base">
            Continuous learning and professional development achievements
          </p>
        </motion.div>

        {/* Certificates Grid */}
        {certificates.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {certificates.map((cert) => (
              <CertificateCard
                key={cert.id}
                certificate={cert}
                variants={itemVariants}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center"
          >
            <div className="bg-accent-soft mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full">
              <Award className="text-accent h-12 w-12" />
            </div>
            <h3 className="text-fg-strong mb-2 text-xl font-semibold">
              Certificates Coming Soon
            </h3>
            <p className="text-muted">
              Professional certifications and learning achievements will be
              displayed here.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function CertificateCard({
  certificate,
  variants,
}: {
  certificate: Certificate;
  variants: Variants;
}) {
  return (
    <motion.a
      href={certificate.credentialUrl}
      target="_blank"
      rel="noopener noreferrer"
      variants={variants}
      whileHover={{ y: -8 }}
      className="group bg-surface/80 backdrop-blur-sm ring-border relative block cursor-pointer overflow-hidden rounded-2xl ring-1 transition-all hover:ring-border-strong"
    >
      {/* Certificate Header */}
      <div className="bg-surface-2 border-border border-b p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ duration: 0.3 }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent shadow-md sm:h-12 sm:w-12"
          >
            <Award className="h-5 w-5 text-white sm:h-6 sm:w-6" />
          </motion.div>

          {/* Issuer Badge */}
          <div className="bg-surface ring-border rounded-full px-2.5 py-1 shadow-sm ring-1 sm:px-3 sm:py-1.5">
            <p className="text-accent text-xs font-bold">
              {certificate.issuer}
            </p>
          </div>
        </div>

        <h3 className="text-fg-strong text-sm leading-snug font-bold sm:text-base lg:text-lg">
          {certificate.title}
        </h3>
      </div>

      {/* Certificate Info */}
      <div className="p-4 sm:p-6">
        {/* Skills */}
        <div className="mb-4 flex flex-wrap gap-1.5 sm:gap-2">
          {certificate.skills.map((skill) => (
            <span
              key={skill}
              className="bg-accent-soft text-accent ring-border rounded-full px-2 py-1 text-xs font-medium ring-1 sm:px-3 sm:py-1.5"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* View Certificate Button */}
        <div className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-contrast shadow-md transition-all group-hover:bg-accent-strong group-hover:shadow-lg sm:py-2.5 sm:text-sm">
          <span>View Certificate</span>
          <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 sm:h-4 sm:w-4" />
        </div>
      </div>
    </motion.a>
  );
}
