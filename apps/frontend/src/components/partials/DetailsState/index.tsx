import Loader from "@/components/partials/Loader";
import getErrorMessage from "@/utils/getErrorMessage";
import { CircleAlert } from "lucide-react";
import React from "react";

type DetailsStateProps = {
  isLoading: boolean;
  error: unknown;
  /** What the page shows, as in "package". */
  name: string;
};

/** Stands in for a details page while there is no record to show. */
const DetailsState: React.FC<DetailsStateProps> = ({
  isLoading,
  error,
  name,
}) =>
  isLoading ? (
    <Loader />
  ) : (
    <div className="flex min-h-80 flex-col items-center justify-center gap-3 text-center">
      <CircleAlert
        className="text-muted-foreground size-10"
        strokeWidth={1.5}
      />
      <p className="text-lg font-semibold">
        {getErrorMessage(error, `This ${name} could not be loaded.`)}
      </p>
    </div>
  );

export default DetailsState;
