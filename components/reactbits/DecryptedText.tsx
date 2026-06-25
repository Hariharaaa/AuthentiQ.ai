'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

type DecryptedTextProps = {
    text: string;
    speed?: number;
    maxIterations?: number;
    className?: string;
    parentClassName?: string;
    animateOn?: "view" | "hover";
    revealDirection?: "start" | "end" | "center";
    sequential?: boolean;
};

export default function DecryptedText({
    text,
    speed = 50,
    maxIterations = 10,
    className = '',
    parentClassName = '',
    animateOn = "view",
    revealDirection = "start",
    sequential = false,
}: DecryptedTextProps) {
    const [displayText, setDisplayText] = useState(text);
    const [isHovering, setIsHovering] = useState(false);
    const [isScrambling, setIsScrambling] = useState(false);
    const revealedIndices = useRef(new Set<number>());
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const ref = useRef<HTMLSpanElement>(null);
    const isInView = useInView(ref, { once: true, margin: "-30px" });

    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";

    useEffect(() => {
        if (animateOn === "view" && isInView && !isScrambling) {
            startScramble();
        }
    }, [isInView, animateOn]);

    const startScramble = () => {
        setIsScrambling(true);
        revealedIndices.current.clear();
        let iteration = 0;

        if (intervalRef.current) clearInterval(intervalRef.current);

        intervalRef.current = setInterval(() => {
            setDisplayText((prevText) => {
                return text
                    .split("")
                    .map((char, index) => {
                        if (char === " ") return " ";

                        if (revealedIndices.current.has(index)) return char;

                        if (Math.random() < 0.1) {
                            revealedIndices.current.add(index);
                            return char;
                        }

                        return chars[Math.floor(Math.random() * chars.length)];
                    })
                    .join("");
            });

            iteration++;
            if (revealedIndices.current.size === text.replace(/ /g, "").length || iteration > maxIterations * text.length) {
                if (intervalRef.current) clearInterval(intervalRef.current);
                setDisplayText(text);
                setIsScrambling(false);
            }
        }, speed);
    };

    const handleMouseEnter = () => {
        if (animateOn === "hover") {
            setIsHovering(true);
            startScramble();
        }
    };

    const handleMouseLeave = () => {
        if (animateOn === "hover") {
            setIsHovering(false);
        }
    };


    return (
        <motion.span
            ref={ref}
            className={`${parentClassName} inline-block whitespace-nowrap`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <span className={className}>{displayText}</span>
        </motion.span>
    );
}
