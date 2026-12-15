import PageTitle from "@/components/PageTitle/index.tsx";

import OpenItemForm from "./OpenItemForm.tsx";
import { useParams } from "react-router-dom";

export default function AddEditOpenItem() {
  const { id } = useParams();

  return (
    <>
      <PageTitle
        title={id ? "Edit Custom Sale Item" : "Add Custom Sale Item"}
        isBack={true}
      />
      <OpenItemForm />
    </>
  );
}
