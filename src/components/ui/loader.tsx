import { cn } from "@/lib/utils";

interface LoaderProps {
    className?: string;
    size?: "sm" | "md" | "lg";
}

const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-5 h-5 border-2",
    lg: "w-8 h-8 border-3",
};

export function Loader({ className, size = "md" }: LoaderProps) {
    return (
        <div
            className={cn(
                "animate-spin rounded-full border-border border-t-foreground",
                sizeClasses[size],
                className
            )}
        />
    );
}
