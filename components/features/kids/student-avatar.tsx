import { cn } from "@/lib/utils";
import Image from "next/image";

type StudentAvatarProps = {
  src?: string | null;
  alt: string;
  className?: string;
};

const StudentAvatar = ({ src, alt, className }: StudentAvatarProps) => {
  const isImage =
    src &&
    (src.startsWith("http") || src.startsWith("blob:") || src.includes("/"));

  if (isImage) {
    return (
      <div
        className={cn(
          "relative w-full h-full overflow-hidden rounded-full",
          className
        )}
      >
        <Image
          src={src!}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>
    );
  }

  const initial = alt ? alt.charAt(0).toUpperCase() : "👶";

  return (
    <span
      className={cn(
        "flex items-center justify-center w-full h-full select-none",
        className
      )}
    >
      {initial}
    </span>
  );
};

export default StudentAvatar;
