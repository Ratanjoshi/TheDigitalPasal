import { buildAssetUrl } from "@/utils/buildAssetUrl";
import galleryIcon from "@/assets/gallery_icon.svg";
import { ImagePlus, X } from "lucide-react";

export const ImageInputUI = ({
  image,
  imageMessage,
  boxClassName = "h-[10rem] md:w-[25rem]",
}: {
  image?: string;
  imageMessage?: string;
  boxClassName?: string;
}) => {
  return (
    <div className="relative w-full">
      <div
        className={`${boxClassName} border border-dashed border-[#C9CBD1] rounded-[6px] flex items-center justify-center`}
      >
        {image !== undefined && image !== "" ? (
          <img
            src={buildAssetUrl(image)}
            alt="Gallery Icon"
            className="object-contain h-full w-full p-[1rem]"
          />
        ) : (
          <img
            src={galleryIcon}
            alt="Gallery Icon"
            className="h-[3rem] w-[5rem]"
          />
        )}
      </div>
      <p className="font-[400] text-[0.75rem] text-start mt-[2px] text-[#626c78]">
        {imageMessage
          ? imageMessage
          : "Allowed JPG, GIF or PNG. Max size of 1MB"}
      </p>
    </div>
  );
};

export const VideoInputUI = ({
  video,
  videoMessage,
}: {
  video?: string | null;
  videoMessage?: string;
  label?: string;
}) => {
  return (
    <div className="relative">
      <div
        className={`h-[10rem] md:w-[25rem] border border-dashed border-[#C9CBD1] rounded-[6px] flex items-center justify-center`}
      >
        {video !== null && video !== "" ? (
          <video
            src={buildAssetUrl(video)}
            controls
            className="object-contain h-full w-full p-[1rem]"
          />
        ) : (
          <div className="flex flex-col items-center">
            <img
              src={galleryIcon}
              alt="Video Icon"
              className="h-[3rem] w-[5rem]"
              onError={(e) => {
                e.currentTarget.src = galleryIcon;
              }}
            />
          </div>
        )}
      </div>
      <p className="font-[400] text-[0.75rem] text-start mt-[2px] text-[#626c78]">
        {videoMessage
          ? videoMessage
          : "Allowed MP4, WebM, OGG. Max size of 50MB"}
      </p>
    </div>
  );
};

type MultipleImageInputUIProps = {
  images: string | string[];
  imageIndex: number;
  fullWidth?: boolean;
  onRemove?: (index: number) => void;
};

export const MultipleImageInputUI = ({
  images,
  imageIndex,
  fullWidth = false,
  onRemove,
}: MultipleImageInputUIProps) => {
  const imageList = Array.isArray(images)
    ? images
    : images
      ? [images]
      : [];

  const resolveSrc = (item: string | { img_url: string }) =>
    buildAssetUrl(typeof item === "string" ? item : item.img_url);

  if (fullWidth) {
    if (imageList.length > 0) {
      return (
        <div className="w-full min-h-[180px] rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4">
          <div className="flex flex-wrap gap-3">
            {imageList.map((item, idx) => (
              <div
                key={idx}
                className="group/image relative h-28 w-28 rounded-lg overflow-hidden border border-gray-200 bg-white shadow-sm"
              >
                <img
                  src={resolveSrc(item as string | { img_url: string })}
                  alt={`Product ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                {onRemove && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove image ${idx + 1}`}
                    className="absolute top-1.5 right-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-100 transition hover:bg-red-500 md:opacity-0 md:group-hover/image:opacity-100"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onRemove(idx);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        onRemove(idx);
                      }
                    }}
                  >
                    <X className="h-4 w-4" />
                  </span>
                )}
              </div>
            ))}
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white text-gray-500">
              <ImagePlus className="h-6 w-6 mb-1" />
              <span className="text-xs font-medium">Add more</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Click to change images · JPG, PNG or WebP · Max 1MB each
          </p>
        </div>
      );
    }

    return (
      <div className="w-full min-h-[180px] rounded-lg border border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-gray-400 hover:bg-gray-100 transition-colors">
        <ImagePlus className="h-8 w-8 text-gray-400" />
        <span className="text-sm font-medium text-gray-700">
          Click to upload product images
        </span>
        <span className="text-xs text-gray-500">
          JPG, PNG or WebP · Max 1MB each
        </span>
      </div>
    );
  }

  return (
    <div className="h-[10rem] w-[25rem] border border-dashed border-[#C9CBD1] rounded-[6px] flex items-center justify-center">
      {imageList.length > 0 ? (
        <img
          src={resolveSrc(
            imageList[imageIndex] as string | { img_url: string },
          )}
          alt="Gallery Image"
          className="object-contain w-full h-full p-[1rem]"
        />
      ) : (
        <img
          src={galleryIcon}
          alt="Gallery Icon"
          className="h-[3rem] w-[5rem]"
        />
      )}
    </div>
  );
};
