'use client';

import { motion } from 'framer-motion';

type BlurTextProps = {
    text: string;
    className?: string;
    delay?: number;
    duration?: number;
};

export default function BlurText({
    text,
    className = '',
    delay = 0,
    duration = 1
}: BlurTextProps) {
    return (
        <motion.div
            initial={{ filter: 'blur(10px)', opacity: 0 }}
            animate={{ filter: 'blur(0px)', opacity: 1 }}
            transition={{ duration, ease: 'easeOut', delay }}
            className={`inline-block ${className}`}
        >
            {text}
        </motion.div>
    );
}
