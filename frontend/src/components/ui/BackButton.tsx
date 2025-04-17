import React from "react";

export default function BackButton({ url }: { url: string }) {
  return (
    <a href={url} className="">
      <img
        alt="Back Arrow"
        src="./BackArrow.svg"
        className="w-24 h-24 object-contain fill-current text-white"
      />
    </a>
  );
}
