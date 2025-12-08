import Node from "./Node.js";

export default class AvLTree {

constructor() {
        this.root = null;
        this.events = []; 
    }

 record(evt) {
        this.events.push(evt);
    }

 getHeight(node) {
        return node ? node.height : 0;
    }

 getBalance(node) {
        if (!node) return 0;
        return this.getHeight(node.left) - this.getHeight(node.right);
    }






    insert(value) {
        this.events = []; 
        this.record({
            type: "start",
            value,
            message: `Start insert(${value})`
        });

        this.root = this._insert(this.root, value);
    }





 _insert(node, value) {

        if (node === null) {
            this.record({
                type: "create",
                value,
                message: `Opret ny node med værdien ${value}`,
                pseudo: `node = new Node(${value})`
            });
            return new Node(value);
        }

        this.record({
            type: "compare",
            node: node.value,
            value,
            message: `Sammenlign ${value} med ${node.value}`,
            pseudo: `if (${value} < ${node.value}) ...`
        });

        if (value < node.value) {

            this.record({
                type: "go-left",
                from: node.value,
                message: `${value} < ${node.value} → gå venstre`,
                pseudo: `node.left = insert(node.left, ${value})`
            });

            node.left = this._insert(node.left, value);
        }

        else if (value > node.value) {

            this.record({
                type: "go-right",
                from: node.value,
                message: `${value} > ${node.value} → gå højre`,
                pseudo: `node.right = insert(node.right, ${value})`
            });

            node.right = this._insert(node.right, value);
        }

        else {
            return node; 
        }


        node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
        const balance = this.getBalance(node);

     
        if (balance > 1 && value < node.left.value) {

            this.record({
                type: "rotate",
                subtype: "LL",
                at: node.value,
                message: `LL rotation ved ${node.value}`,
                pseudo: `rightRotate(${node.value})`
            });

            return this.rightRotate(node);
        }

        if (balance < -1 && value > node.right.value) {

            this.record({
                type: "rotate",
                subtype: "RR",
                at: node.value,
                message: `RR rotation ved ${node.value}`,
                pseudo: `leftRotate(${node.value})`
            });

            return this.leftRotate(node);
        }

        if (balance > 1 && value > node.left.value) {

            this.record({
                type: "rotate",
                subtype: "LR",
                at: node.value,
                message: `LR rotation ved ${node.value}`,
                pseudo: `leftRotate(${node.left.value}); rightRotate(${node.value});`
            });

            node.left = this.leftRotate(node.left);
            return this.rightRotate(node);
        }

        if (balance < -1 && value < node.right.value) {

            this.record({
                type: "rotate",
                subtype: "RL",
                at: node.value,
                message: `RL rotation ved ${node.value}`,
                pseudo: `rightRotate(${node.right.value}); leftRotate(${node.value});`
            });

            node.right = this.rightRotate(node.right);
            return this.leftRotate(node);
        }

        return node;
    }


    delete(value) {
    this.events = [];

    this.record({
        type: "delete-start",
        value,
        message: `Start delete(${value})`
    });

    this.root = this._delete(this.root, value);

}


_delete(node, value) {

    if (node === null) {
        this.record({
            type: "not-found",
            value,
            message: `Værdien ${value} findes ikke i træet`
        });
        return null;
    }

    balance = height (left) - height(right) 

    this.record({
        type: "compare",
        node: node.value,
        value,
        message: `Sammenlign delete(${value}) med ${node.value}`,
        pseudo: `if (${value} < ${node.value}) ...`
    });

    if (value < node.value) {

        this.record({
            type: "go-left",
            message: `${value} < ${node.value} → gå venstre`,
            pseudo: `node.left = delete(node.left, ${value})`
        });

        node.left = this._delete(node.left, value);
    }

    else if (value > node.value) {

        this.record({
            type: "go-right",
            message: `${value} > ${node.value} → gå højre`,
            pseudo: `node.right = delete(node.right, ${value})`
        });

        node.right = this._delete(node.right, value);
    }

    else {

        this.record({
            type: "delete-found",
            message: `Fundet node ${node.value} — slettes`,
            pseudo: `// håndter delete-case`
        });

        if (!node.left && !node.right) {
            this.record({
                type: "delete-leaf",
                message: `Node ${node.value} er et blad → fjernes`,
                pseudo: `return null`
            });
            return null;
        }

        if (!node.left) {
            this.record({
                type: "delete-one-child",
                message: `Node ${node.value} har kun højre barn`,
                pseudo: `return node.right`
            });
            return node.right;
        }

        if (!node.right) {
            this.record({
                type: "delete-one-child",
                message: `Node ${node.value} har kun venstre barn`,
                pseudo: `return node.left`
            });
            return node.left;
        }

        this.record({
            type: "delete-two-children",
            message: `Node ${node.value} har to børn — find inorder-successor`,
            pseudo: `successor = minValue(node.right)`
        });

        const successor = this.minValueNode(node.right);

        this.record({
            type: "replace",
            message: `Erstat ${node.value} med successor ${successor.value}`,
            pseudo: `node.value = successor.value`
        });

        node.value = successor.value;

        node.right = this._delete(node.right, successor.value);
    }

    node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));

    const balance = this.getBalance(node);

    if (balance > 1 && this.getBalance(node.left) >= 0) {
        this.record({
            type: "rotate",
            subtype: "LL",
            at: node.value,
            message: `LL rotation efter delete ved ${node.value}`,
            pseudo: `rightRotate(${node.value})`
        });
        return this.rightRotate(node);
    }

    if (balance > 1 && this.getBalance(node.left) < 0) {
        this.record({
            type: "rotate",
            subtype: "LR",
            at: node.value,
            message: `LR rotation efter delete ved ${node.value}`,
            pseudo: `leftRotate(node.left); rightRotate(node)`
        });
        node.left = this.leftRotate(node.left);
        return this.rightRotate(node);
    }

    if (balance < -1 && this.getBalance(node.right) <= 0) {
        this.record({
            type: "rotate",
            subtype: "RR",
            at: node.value,
            message: `RR rotation efter delete ved ${node.value}`,
            pseudo: `leftRotate(${node.value})`
        });
        return this.leftRotate(node);
    }

    if (balance < -1 && this.getBalance(node.right) > 0) {
        this.record({
            type: "rotate",
            subtype: "RL",
            at: node.value,
            message: `RL rotation efter delete ved ${node.value}`,
            pseudo: `rightRotate(node.right); leftRotate(node)`
        });
        node.right = this.rightRotate(node.right);
        return this.leftRotate(node);
    }

    return node;
}
minValueNode(node) {
    let current = node;
    while (current.left !== null) {
        current = current.left;
    }
    return current;
}

rightRotate(y) {
        const x = y.left;
        const T2 = x.right;

        x.right = y;
        y.left = T2;

        y.height = 1 + Math.max(this.getHeight(y.left), this.getHeight(y.right));
        x.height = 1 + Math.max(this.getHeight(x.left), this.getHeight(x.right));

        return x;
    }

    leftRotate(x) {
        const y = x.right;
        const T2 = y.left;

        y.left = x;
        x.right = T2;

        x.height = 1 + Math.max(this.getHeight(x.left), this.getHeight(x.right));
        y.height = 1 + Math.max(this.getHeight(y.left), this.getHeight(y.right));

        return y;
    }
}
