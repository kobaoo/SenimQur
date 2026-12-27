import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/core/store/store";
import { login } from "@/features/auth";
import type { User } from "@/shared/types";

/** Рендер с настоящим store. user — кто «вошёл» до начала теста. */
export function renderWithStore(ui: ReactElement, { user }: { user?: User } = {}) {
  const store = makeStore();
  if (user) store.dispatch(login.fulfilled(user, "test", { email: user.email, password: "" }));
  return {
    store,
    actor: userEvent.setup(),
    ...render(ui, {
      wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
    }),
  };
}
