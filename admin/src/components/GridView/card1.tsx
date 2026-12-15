import { buildAssetUrl } from "@/utils/buildAssetUrl";
import userImage from "@/assets/user_image.jpeg";

type Card1Props = {
  handleNewUser: (id: number) => void;
  imageUrl: string | null;
  id: number;
  firstName: string;
  lastName: string;
  gender: string;
  email: string;
  mobileNo: string;
};

export default function Card1({
  handleNewUser,
  imageUrl,
  id,
  firstName,
  lastName,
  gender,
  email,
  mobileNo,
}: Readonly<Card1Props>) {
  const src = imageUrl ? buildAssetUrl(imageUrl) : userImage;

  return (
    <button
      key={id}
      onClick={() => handleNewUser(id)}
      className="flex gap-[0.75rem] p-[0.75rem] bg-white min-w-[20rem] rounded-[0.75rem] cursor-pointer"
    >
      <div className="h-[3.75rem] w-[3.75rem] shrink-0 overflow-hidden rounded-full bg-gray-100">
        <img
          src={src || userImage}
          alt="User"
          height={60}
          width={60}
          className="rounded-full h-[3.75rem] w-[3.75rem] object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = userImage;
          }}
        />
      </div>
      <div className="text-start">
        <div className="pb-[0.5rem] space-y-[2px] mt-[2px]">
          <p>
            <span className="font-[700] text-[1rem] text-[#555621]">
              {firstName}
            </span>
            <br />
            <span className="font-[700] text-[1rem] text-[#555621]">
              {lastName},{" "}
            </span>
            <span className="font-[700] text-[1rem] text-[#B0AF86] capitalize">
              {gender.charAt(0)}
            </span>
          </p>
          <p>User</p>
        </div>

        <p className="mt-[1rem] text-blue-500">{email}</p>
      </div>
    </button>
  );
}
