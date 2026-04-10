package handlers

import (
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

type hub struct {
	mu      sync.RWMutex
	lessons map[string]map[*websocket.Conn]bool
}

var wsHub = &hub{
	lessons: make(map[string]map[*websocket.Conn]bool),
}

func WsHandler(c *gin.Context) {
	lessonID := c.Param("id")

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	wsHub.mu.Lock()
	if wsHub.lessons[lessonID] == nil {
		wsHub.lessons[lessonID] = make(map[*websocket.Conn]bool)
	}
	wsHub.lessons[lessonID][conn] = true
	wsHub.mu.Unlock()

	defer func() {
		wsHub.mu.Lock()
		delete(wsHub.lessons[lessonID], conn)
		wsHub.mu.Unlock()
	}()

	for {
		if _, _, err := conn.ReadMessage(); err != nil {
			break
		}
	}
}

func BroadcastAttendance(lessonID, studentName string) {
	wsHub.mu.RLock()
	defer wsHub.mu.RUnlock()

	msg := map[string]string{"name": studentName}
	for conn := range wsHub.lessons[lessonID] {
		conn.WriteJSON(msg)
	}
}
