import { Navigate, useLocation, useParams } from "react-router-dom";
import Detail from "../Components/Detail";

export default function Series() {
  const { id } = useParams();
  const { hash, search } = useLocation();
  if (hash === "#episodios") {
    return <Navigate replace to={"/series/servers/" + id + search} />;
  }
  return <Detail key={id} id={id} series />;
}
