import React from "react"
import ReactDOM from "react-dom/client"
import { Provider } from "react-redux"
import { BrowserRouter } from "react-router-dom"
import { ChakraProvider } from "@chakra-ui/react"

import { store } from "./app/store"
import { theme } from "./theme/theme"
import App from "./App"

const rootElement = document.getElementById("root")
if (!rootElement) throw new Error("Root element not found")
ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <ChakraProvider theme={theme}>
            <Provider store={store}>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </Provider>
        </ChakraProvider>
    </React.StrictMode>
)
